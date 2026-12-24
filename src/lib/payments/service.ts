import "server-only";

import type Stripe from "stripe";

import type { SessionUser } from "@/lib/auth/types";
import { toCents, type Currency } from "@/lib/currency";
import { db } from "@/lib/db";
import type { ServiceResult } from "@/lib/recetarios/service";

import { getEurRate } from "./fx";
import { stripe } from "./stripe";

const fail = (status: number, message: string) => ({ ok: false as const, status, message });

/** Un pago pendiente más viejo que esto ya no puede completarse (la sesión de Stripe caduca a los 30 min). */
const PENDING_MAX_MS = 40 * 60_000;

export const invoiceLabel = (n: bigint | null, paidAt: Date | null) => (n === null ? null : `YDP-${(paidAt ?? new Date()).getFullYear()}-${String(n).padStart(5, "0")}`);

/** Crea el pago pendiente y la sesión de Stripe Checkout. El importe sale SIEMPRE de la BD (precio de la versión publicada × tasa), nunca del cliente. */
export async function createCheckout(user: SessionUser, slug: string, currency: Currency, origin: string): Promise<ServiceResult<{ url: string }>> {
  const s = stripe();
  if (!s) return fail(503, "El pago aún no está disponible. Inténtalo más tarde.");
  if (!user.emailVerified) return fail(403, "Confirma tu correo para poder comprar.");

  const recetario = await db.recetario.findFirst({ where: { slug, status: "published" }, include: { versions: { where: { state: "published" } } } });
  const version = recetario?.versions[0];
  if (!recetario || !version || version.usd === null) return fail(404, "Este recetario no está a la venta.");
  const owned = await db.recetarioAccess.findUnique({ where: { userId_recetarioId: { userId: user.id, recetarioId: recetario.id } } });
  if (owned?.revokedAt) return fail(403, "Tu acceso a este recetario está suspendido. Escríbenos si crees que es un error.");
  if (owned) return fail(409, "Ya tienes este recetario.");

  const usd = Number(version.usd);
  let rate = 1;
  if (currency === "EUR") {
    const eur = await getEurRate();
    if (!eur) return fail(503, "Ahora mismo no podemos cobrar en euros. Elige dólares.");
    rate = eur.perUsd;
  }
  const amountCents = toCents(usd, rate);
  if (amountCents < 50) return fail(400, "El importe es demasiado bajo para cobrarlo.");

  // Los intentos anteriores sin terminar de este recetario dejan de valer: solo cuenta el último.
  await db.payment.updateMany({ where: { userId: user.id, recetarioId: recetario.id, provider: "stripe", status: "pending" }, data: { status: "expired" } });
  const payment = await db.payment.create({
    data: { userId: user.id, recetarioId: recetario.id, versionId: version.id, provider: "stripe", currency, amountCents, baseUsdCents: toCents(usd), fxRate: rate },
    select: { id: true },
  });

  try {
    const session = await s.checkout.sessions.create({
      mode: "payment",
      client_reference_id: payment.id,
      customer_email: user.email, // Stripe lo necesita para enviar el recibo
      locale: "es",
      line_items: [{ quantity: 1, price_data: { currency: currency.toLowerCase(), unit_amount: amountCents, product_data: { name: `Recetario: ${version.title}` } } }],
      metadata: { payment_id: payment.id, user_id: user.id },
      payment_intent_data: { metadata: { payment_id: payment.id } },
      success_url: `${origin}/recetarios/${slug}?pago=ok&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/recetarios/${slug}?pago=cancelado`,
      expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
    });
    if (!session.url) throw new Error("Stripe no devolvió la URL de pago");
    await db.payment.update({ where: { id: payment.id }, data: { providerRef: session.id } });
    return { ok: true, url: session.url };
  } catch (e) {
    console.error("[checkout] Stripe falló:", e instanceof Error ? e.message : e);
    await db.payment.update({ where: { id: payment.id }, data: { status: "failed", failureReason: "stripe_error" } });
    return fail(502, "No hemos podido iniciar el pago. Inténtalo de nuevo en un momento.");
  }
}

export type ConfirmResult = { status: "paid" | "pending" | "expired" | "failed" | "unknown"; slug?: string };

/**
 * Sincroniza un pago con el estado REAL de su Checkout Session en Stripe (se consulta a Stripe: no se fía de lo que llegue por la URL).
 * Lo llaman el webhook y la página de retorno; es idempotente, así que da igual que lleguen los dos. Al confirmarse concede el acceso,
 * asigna número de factura y avisa al equipo, todo en una transacción.
 */
export async function confirmCheckoutSession(sessionId: string, opts: { failed?: boolean } = {}): Promise<ConfirmResult> {
  const s = stripe();
  if (!s) return { status: "unknown" };
  const payment = await db.payment.findUnique({ where: { providerRef: sessionId } });
  if (!payment) return { status: "unknown" };
  const recetario = await db.recetario.findUnique({ where: { id: payment.recetarioId }, select: { slug: true } });
  const slug = recetario?.slug;
  if (payment.status === "paid") return { status: "paid", slug };

  const session = await s.checkout.sessions.retrieve(sessionId, { expand: ["payment_intent.latest_charge"] });

  if (session.payment_status === "paid") {
    if (session.amount_total !== payment.amountCents || session.currency?.toUpperCase() !== payment.currency) {
      await db.payment.updateMany({ where: { id: payment.id, status: { not: "paid" } }, data: { status: "failed", failureReason: "amount_mismatch" } });
      await db.notification.create({ data: { audience: "staff", kind: "payment_failed", severity: "warning", title: "Pago con importe inesperado", body: `Stripe cobró ${session.amount_total} ${session.currency} y esperábamos ${payment.amountCents} ${payment.currency}. No se ha dado acceso.`, href: "/admin/pagos" } });
      return { status: "failed", slug };
    }
    const intent = typeof session.payment_intent === "object" ? (session.payment_intent as Stripe.PaymentIntent | null) : null;
    const charge = intent && typeof intent.latest_charge === "object" ? (intent.latest_charge as Stripe.Charge | null) : null;
    await markPaid(payment.id, charge?.payment_method_details?.type ?? null, charge?.receipt_url ?? null);
    return { status: "paid", slug };
  }

  if (opts.failed) {
    await db.payment.updateMany({ where: { id: payment.id, status: "pending" }, data: { status: "failed", failureReason: "async_payment_failed" } });
    return { status: "failed", slug };
  }
  if (session.status === "expired") {
    await db.payment.updateMany({ where: { id: payment.id, status: "pending" }, data: { status: "expired" } });
    return { status: "expired", slug };
  }
  return { status: "pending", slug };
}

/** Marca el pago como cobrado UNA sola vez (el `UPDATE … WHERE status <> 'paid'` hace de cerrojo) y da el acceso. */
async function markPaid(paymentId: string, method: string | null, receiptUrl: string | null) {
  await db.$transaction(async (tx) => {
    const done = await tx.$queryRaw<{ user_id: string; recetario_id: string; version_id: string; currency: string; amount_cents: number }[]>`
      UPDATE payments SET status = 'paid', paid_at = now(), invoice_number = nextval('payment_invoice_seq'),
             method = ${method}, receipt_url = ${receiptUrl}, failure_reason = NULL
      WHERE id = ${paymentId}::uuid AND status <> 'paid'
      RETURNING user_id, recetario_id, version_id, currency, amount_cents`;
    const p = done[0];
    if (!p) return; // otro proceso ya lo confirmó
    await tx.recetarioAccess.upsert({
      where: { userId_recetarioId: { userId: p.user_id, recetarioId: p.recetario_id } },
      create: { userId: p.user_id, recetarioId: p.recetario_id, source: "purchase", paymentId },
      update: {},
    });
    const [buyer, version] = await Promise.all([
      tx.user.findUnique({ where: { id: p.user_id }, select: { name: true, lastName1: true } }),
      tx.recetarioVersion.findUnique({ where: { id: p.version_id }, select: { title: true } }),
    ]);
    const amount = new Intl.NumberFormat("es-ES", { style: "currency", currency: p.currency }).format(p.amount_cents / 100);
    await tx.notification.create({
      data: { audience: "staff", kind: "purchase", severity: "info", title: `Nueva compra: ${version?.title ?? "recetario"}`, body: `${buyer ? `${buyer.name} ${buyer.lastName1}`.trim() : "Un usuario"} ha pagado ${amount} (${method ?? "Stripe"}). Acceso concedido.`, href: "/admin/pagos" },
    });
  });
}

export type PaymentRow = {
  id: string;
  recetario: { slug: string | null; title: string };
  kind: string;
  provider: string;
  status: string;
  currency: string;
  amountCents: number;
  baseUsdCents: number;
  method: string | null;
  receiptUrl: string | null;
  invoice: string | null;
  failureReason: string | null;
  /** Solo desbloqueos con comprobante. */
  reference: string | null;
  note: string | null;
  hasProof: boolean;
  reviewedAt: Date | null;
  createdAt: Date;
  paidAt: Date | null;
};

async function toRows(payments: Awaited<ReturnType<typeof db.payment.findMany>>): Promise<PaymentRow[]> {
  const [versions, recetarios] = await Promise.all([
    db.recetarioVersion.findMany({ where: { id: { in: payments.map((p) => p.versionId) } }, select: { id: true, title: true } }),
    db.recetario.findMany({ where: { id: { in: payments.map((p) => p.recetarioId) } }, select: { id: true, slug: true } }),
  ]);
  return payments.map((p) => ({
    id: p.id,
    recetario: { slug: recetarios.find((r) => r.id === p.recetarioId)?.slug ?? null, title: versions.find((v) => v.id === p.versionId)?.title ?? "Recetario" },
    kind: p.kind,
    provider: p.provider,
    // Un pago pendiente que ya no puede completarse se enseña como caducado.
    // (solo Stripe: una solicitud de desbloqueo espera a que el admin la revise, el tiempo que haga falta)
    status: p.provider === "stripe" && p.status === "pending" && Date.now() - p.createdAt.getTime() > PENDING_MAX_MS ? "expired" : p.status,
    currency: p.currency,
    amountCents: p.amountCents,
    baseUsdCents: p.baseUsdCents,
    method: p.method,
    receiptUrl: p.receiptUrl,
    invoice: invoiceLabel(p.invoiceNumber, p.paidAt),
    failureReason: p.failureReason,
    reference: p.reference,
    note: p.note,
    hasProof: p.proofKey !== null,
    reviewedAt: p.reviewedAt,
    createdAt: p.createdAt,
    paidAt: p.paidAt,
  }));
}

export const USER_PAYMENTS_PAGE_SIZE = 10;
export type UserPaymentFilters = { status?: string; kind?: string; page: number };

/**
 * Historial de pagos de un usuario (Mi cuenta → Compras y pagos), del más reciente al más antiguo, paginado y con filtros de estado y tipo.
 * Los intentos de compra sin terminar (pendientes o caducados) no aportan nada al usuario y no salen.
 */
export async function listUserPayments(userId: string, f: UserPaymentFilters = { page: 1 }) {
  const where = {
    userId,
    NOT: { kind: "purchase", status: { in: ["pending", "expired"] } },
    ...(f.status ? { status: f.status } : {}),
    ...(f.kind ? { kind: f.kind } : {}),
  };
  const [payments, total] = await Promise.all([
    db.payment.findMany({ where, orderBy: { createdAt: "desc" }, skip: (Math.max(1, f.page) - 1) * USER_PAYMENTS_PAGE_SIZE, take: USER_PAYMENTS_PAGE_SIZE }),
    db.payment.count({ where }),
  ]);
  return { payments: await toRows(payments), total, pageSize: USER_PAYMENTS_PAGE_SIZE };
}

export type AdminPaymentRow = PaymentRow & { user: { name: string; email: string } | null };

export type PaymentFilters = { status?: string; q?: string; recetarioId?: string; currency?: string; method?: string; from?: string; to?: string; page: number };
export const ADMIN_PAYMENTS_PAGE_SIZE = 25;

const asDate = (v: string | undefined, endOfDay = false) => {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return undefined;
  const d = new Date(`${v}T${endOfDay ? "23:59:59.999" : "00:00:00.000"}Z`);
  return Number.isNaN(d.getTime()) ? undefined : d;
};

/**
 * Pagos de todos los usuarios para el panel de admin, con filtros (estado, usuario, recetario, divisa, método, fechas) y paginación.
 * Sin filtros salen TODOS, también los intentos pendientes o caducados. Devuelve además el resumen de lo filtrado (base de los KPI).
 */
export async function listAdminPayments(f: PaymentFilters) {
  const q = f.q?.trim();
  let userIds: string[] | undefined;
  if (q) {
    const users = await db.user.findMany({
      where: { OR: [{ name: { contains: q, mode: "insensitive" } }, { lastName1: { contains: q, mode: "insensitive" } }, { lastName2: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }] },
      select: { id: true },
      take: 200,
    });
    userIds = users.map((u) => u.id);
  }
  const from = asDate(f.from);
  const to = asDate(f.to, true);
  const where = {
    ...(f.status ? { status: f.status } : {}),
    ...(f.recetarioId ? { recetarioId: f.recetarioId } : {}),
    ...(f.currency ? { currency: f.currency } : {}),
    ...(f.method ? { method: f.method } : {}),
    ...(userIds ? { userId: { in: userIds } } : {}),
    ...(from || to ? { createdAt: { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) } } : {}),
  };
  const [payments, total, paid] = await Promise.all([
    db.payment.findMany({ where, orderBy: { createdAt: "desc" }, skip: (Math.max(1, f.page) - 1) * ADMIN_PAYMENTS_PAGE_SIZE, take: ADMIN_PAYMENTS_PAGE_SIZE }),
    db.payment.count({ where }),
    db.payment.aggregate({ where: { ...where, status: "paid" }, _count: true, _sum: { baseUsdCents: true } }),
  ]);
  const [rows, users] = await Promise.all([
    toRows(payments),
    db.user.findMany({ where: { id: { in: payments.map((p) => p.userId) } }, select: { id: true, name: true, lastName1: true, lastName2: true, email: true, anonymizedAt: true } }),
  ]);
  return {
    payments: rows.map((r, i): AdminPaymentRow => {
      const u = users.find((x) => x.id === payments[i].userId);
      return { ...r, user: u ? { name: u.anonymizedAt ? "Cuenta eliminada" : `${u.name} ${u.lastName1} ${u.lastName2}`.trim(), email: u.anonymizedAt ? "" : u.email } : null };
    }),
    total,
    pageSize: ADMIN_PAYMENTS_PAGE_SIZE,
    summary: { paidCount: paid._count, paidBaseUsdCents: paid._sum.baseUsdCents ?? 0 },
  };
}

/** Recetarios a los que tiene acceso un usuario (la biblioteca real). */
export async function listLibrary(userId: string) {
  const access = await db.recetarioAccess.findMany({ where: { userId, revokedAt: null }, orderBy: { createdAt: "desc" } });
  const [recetarios, payments] = await Promise.all([
    db.recetario.findMany({ where: { id: { in: access.map((a) => a.recetarioId) } }, select: { id: true, slug: true } }),
    db.payment.findMany({ where: { id: { in: access.flatMap((a) => (a.paymentId ? [a.paymentId] : [])) } }, select: { id: true, method: true } }),
  ]);
  return access.flatMap((a) => {
    const slug = recetarios.find((r) => r.id === a.recetarioId)?.slug;
    if (!slug) return [];
    return [{ slug, source: a.source as "purchase" | "manual", method: payments.find((p) => p.id === a.paymentId)?.method ?? null, grantedAt: a.createdAt }];
  });
}

/** Recetarios con una solicitud de desbloqueo en revisión o con el acceso retirado (la ficha del recetario lo explica en vez de ofrecer comprar). */
export async function listAccessStates(userId: string) {
  const [pending, revoked] = await Promise.all([
    db.payment.findMany({ where: { userId, kind: "unlock", status: "pending" }, select: { recetarioId: true } }),
    db.recetarioAccess.findMany({ where: { userId, revokedAt: { not: null } }, select: { recetarioId: true } }),
  ]);
  const slugs = async (ids: string[]) => (await db.recetario.findMany({ where: { id: { in: ids } }, select: { slug: true } })).map((r) => r.slug);
  const [pendingSlugs, revokedSlugs] = await Promise.all([slugs(pending.map((p) => p.recetarioId)), slugs(revoked.map((r) => r.recetarioId))]);
  return { pending: pendingSlugs, revoked: revokedSlugs };
}
