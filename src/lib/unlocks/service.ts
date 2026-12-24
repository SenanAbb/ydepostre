import "server-only";

import { after } from "next/server";

import { logAdminAction } from "@/lib/account/admin-users";
import type { SessionUser } from "@/lib/auth/types";
import { isSuperadmin } from "@/lib/auth/roles";
import { MANUAL_METHODS, toCents, type ManualMethod } from "@/lib/currency";
import { db } from "@/lib/db";
import { sendMail } from "@/lib/mail/send";
import { unlockApprovedMail, unlockRejectedMail } from "@/lib/mail/templates";
import { notifyUser } from "@/lib/notifications";
import type { ServiceResult } from "@/lib/recetarios/service";
import { storage } from "@/lib/storage";

const fail = (status: number, message: string) => ({ ok: false as const, status, message });

/** Los comprobantes entran por la función serverless (tope de cuerpo de Vercel: 4,5 MB), así que 4 MB. */
export const PROOF_MAX_BYTES = 4 * 1024 * 1024;
const REQUESTS_PER_DAY = 5;

const PROOF_TYPES = [
  { type: "image/jpeg", ext: "jpg", magic: [0xff, 0xd8, 0xff] },
  { type: "image/png", ext: "png", magic: [0x89, 0x50, 0x4e, 0x47] },
  { type: "application/pdf", ext: "pdf", magic: [0x25, 0x50, 0x44, 0x46] },
] as const;

/** El tipo se decide por el CONTENIDO del archivo (no por lo que diga el navegador). WebP: «RIFF» + 4 bytes + «WEBP». */
function sniffProof(buf: Buffer): { type: string; ext: string } | null {
  for (const t of PROOF_TYPES) if (t.magic.every((b, i) => buf[i] === b)) return { type: t.type, ext: t.ext };
  if (buf.subarray(0, 4).toString("latin1") === "RIFF" && buf.subarray(8, 12).toString("latin1") === "WEBP") return { type: "image/webp", ext: "webp" };
  return null;
}

const personName = (u: { name: string; lastName1: string } | null) => (u ? `${u.name} ${u.lastName1}`.trim() : "Un usuario");
const clip = (v: string | null | undefined, max: number) => (v?.trim() ? v.trim().slice(0, max) : null);

/** Envía el correo ya respondida la petición; un fallo de SMTP nunca rompe la acción del admin. */
const mailLater = (build: () => Promise<Parameters<typeof sendMail>[0] | null>) =>
  after(async () => {
    try {
      const mail = await build();
      if (mail) await sendMail(mail);
    } catch (e) {
      console.error("[unlock] correo no enviado:", e instanceof Error ? e.message : e);
    }
  });

type RequestInput = { method: string; reference: string | null; note: string | null; file: File | null };

/** El usuario pide el desbloqueo de un recetario que pagó fuera de la plataforma, adjuntando el comprobante. */
export async function requestUnlock(user: SessionUser, slug: string, input: RequestInput): Promise<ServiceResult<{ id: string }>> {
  if (!user.emailVerified) return fail(403, "Confirma tu correo para poder pedirlo.");
  if (!MANUAL_METHODS.includes(input.method as ManualMethod)) return fail(400, "Elige cómo pagaste.");
  const reference = clip(input.reference, 80);
  const note = clip(input.note, 500);
  if (!input.file || input.file.size === 0) return fail(400, "Adjunta el comprobante del pago.");
  if (input.file.size > PROOF_MAX_BYTES) return fail(413, "El comprobante pesa demasiado (máximo 4 MB).");
  const buf = Buffer.from(await input.file.arrayBuffer());
  const proof = sniffProof(buf);
  if (!proof) return fail(400, "El comprobante debe ser una imagen (JPG, PNG, WebP) o un PDF.");

  const recetario = await db.recetario.findFirst({ where: { slug, status: "published" }, include: { versions: { where: { state: "published" } } } });
  const version = recetario?.versions[0];
  if (!recetario || !version || version.usd === null) return fail(404, "Este recetario no está a la venta.");

  const existing = await db.recetarioAccess.findUnique({ where: { userId_recetarioId: { userId: user.id, recetarioId: recetario.id } } });
  if (existing?.revokedAt) return fail(403, "Tu acceso a este recetario está suspendido. Escríbenos si crees que es un error.");
  if (existing) return fail(409, "Ya tienes este recetario.");
  const recent = await db.payment.count({ where: { userId: user.id, kind: "unlock", createdAt: { gte: new Date(Date.now() - 24 * 3600_000) } } });
  if (recent >= REQUESTS_PER_DAY) return fail(429, "Has enviado demasiadas solicitudes hoy. Inténtalo mañana.");

  const usdCents = toCents(Number(version.usd));
  let paymentId: string;
  try {
    const created = await db.payment.create({
      data: { userId: user.id, recetarioId: recetario.id, versionId: version.id, kind: "unlock", provider: "manual", currency: "USD", amountCents: usdCents, baseUsdCents: usdCents, method: input.method, reference, note },
      select: { id: true },
    });
    paymentId = created.id;
  } catch (e) {
    // El índice único parcial impide dos solicitudes pendientes del mismo usuario y recetario.
    if ((e as { code?: string }).code === "P2002") return fail(409, "Ya tienes una solicitud en revisión para este recetario.");
    throw e;
  }

  const key = `proofs/${paymentId}.${proof.ext}`;
  try {
    await storage().putPrivate(key, buf, proof.type);
    await db.$transaction([
      db.payment.update({ where: { id: paymentId }, data: { proofKey: key, proofType: proof.type } }),
      db.notification.create({
        data: {
          audience: "staff",
          kind: "unlock_request",
          severity: "action",
          title: `Solicitud de desbloqueo: ${version.title}`,
          body: `${personName(user)} dice que pagó por ${input.method.replace("_", " ")} y adjunta un comprobante.`,
          href: "/admin/desbloqueos",
        },
      }),
    ]);
  } catch (e) {
    console.error("[unlock] no se pudo guardar la solicitud:", e instanceof Error ? e.message : e);
    await db.payment.delete({ where: { id: paymentId } }).catch(() => {});
    await storage().deletePrivate(key).catch(() => {});
    return fail(500, "No hemos podido guardar tu solicitud. Inténtalo de nuevo.");
  }
  return { ok: true, id: paymentId };
}

/** Un usuario no ve a los superadmin y no se opera sobre cuentas anonimizadas. */
async function visibleTarget(actor: SessionUser, userId: string) {
  const u = await db.user.findUnique({ where: { id: userId }, select: { id: true, name: true, lastName1: true, email: true, role: true, anonymizedAt: true } });
  if (!u || u.anonymizedAt || (u.role === "superadmin" && !isSuperadmin(actor.role))) return null;
  return u;
}

/** Aprueba una solicitud pendiente: da el acceso (o lo recupera si estaba revocado), avisa y escribe al usuario. */
export async function approveUnlock(admin: SessionUser, paymentId: string): Promise<ServiceResult> {
  const result = await db.$transaction(async (tx) => {
    const claimed = await tx.payment.updateMany({
      where: { id: paymentId, kind: "unlock", status: "pending" },
      data: { status: "paid", paidAt: new Date(), reviewedBy: admin.id, reviewedAt: new Date(), failureReason: null },
    });
    if (claimed.count === 0) return null; // ya resuelta (o no existe): otro admin se adelantó
    const p = await tx.payment.findUniqueOrThrow({ where: { id: paymentId } });
    const version = await tx.recetarioVersion.findUnique({ where: { id: p.versionId }, select: { title: true } });
    const recetario = await tx.recetario.findUnique({ where: { id: p.recetarioId }, select: { slug: true } });
    const current = await tx.recetarioAccess.findUnique({ where: { userId_recetarioId: { userId: p.userId, recetarioId: p.recetarioId } } });
    if (!current || current.revokedAt) {
      await tx.recetarioAccess.upsert({
        where: { userId_recetarioId: { userId: p.userId, recetarioId: p.recetarioId } },
        create: { userId: p.userId, recetarioId: p.recetarioId, source: "manual", grantedBy: admin.id, paymentId, note: "Desbloqueo con comprobante" },
        update: { source: "manual", grantedBy: admin.id, paymentId, note: "Desbloqueo con comprobante", revokedAt: null, revokedBy: null, revokeReason: null },
      });
    }
    const title = version?.title ?? "tu recetario";
    await notifyUser(tx, p.userId, { kind: "unlock_approved", title: `Ya puedes descargar «${title}»`, body: "Hemos revisado tu comprobante y tu recetario está desbloqueado.", href: recetario?.slug ? `/recetarios/${recetario.slug}` : "/mis-recetarios" });
    await logAdminAction(tx, admin.id, p.userId, "unlock_approve", { recetarioId: p.recetarioId, paymentId });
    return { userId: p.userId, title, slug: recetario?.slug ?? "" };
  });
  if (!result) return fail(409, "Esta solicitud ya estaba resuelta.");
  mailLater(async () => {
    const u = await db.user.findUnique({ where: { id: result.userId }, select: { email: true, name: true } });
    return u ? unlockApprovedMail(u.email, u.name, result.title, result.slug) : null;
  });
  return { ok: true };
}

/** Rechaza una solicitud pendiente con un motivo que verá el usuario (en su centro de notificaciones, su historial y por correo). */
export async function rejectUnlock(admin: SessionUser, paymentId: string, reason: string): Promise<ServiceResult> {
  const why = reason.trim().slice(0, 500);
  if (why.length < 3) return fail(400, "Escribe el motivo del rechazo.");
  const result = await db.$transaction(async (tx) => {
    const claimed = await tx.payment.updateMany({
      where: { id: paymentId, kind: "unlock", status: "pending" },
      data: { status: "rejected", failureReason: why, reviewedBy: admin.id, reviewedAt: new Date() },
    });
    if (claimed.count === 0) return null;
    const p = await tx.payment.findUniqueOrThrow({ where: { id: paymentId } });
    const version = await tx.recetarioVersion.findUnique({ where: { id: p.versionId }, select: { title: true } });
    const recetario = await tx.recetario.findUnique({ where: { id: p.recetarioId }, select: { slug: true } });
    const title = version?.title ?? "tu recetario";
    await notifyUser(tx, p.userId, { kind: "unlock_rejected", severity: "warning", title: `No hemos podido verificar tu pago de «${title}»`, body: `Motivo: ${why}`, href: recetario?.slug ? `/recetarios/${recetario.slug}` : "/mi-cuenta/compras" });
    await logAdminAction(tx, admin.id, p.userId, "unlock_reject", { recetarioId: p.recetarioId, paymentId, reason: why });
    return { userId: p.userId, title, slug: recetario?.slug ?? "" };
  });
  if (!result) return fail(409, "Esta solicitud ya estaba resuelta.");
  mailLater(async () => {
    const u = await db.user.findUnique({ where: { id: result.userId }, select: { email: true, name: true } });
    return u ? unlockRejectedMail(u.email, u.name, result.title, result.slug, why) : null;
  });
  return { ok: true };
}

/** El admin da acceso a un recetario a un usuario sin pago (o se lo devuelve si estaba revocado). Cierra su solicitud pendiente, si la hay. */
export async function grantAccess(admin: SessionUser, userId: string, recetarioId: string, note: string | null): Promise<ServiceResult> {
  const target = await visibleTarget(admin, userId);
  if (!target) return fail(404, "Esa cuenta no existe.");
  const recetario = await db.recetario.findUnique({ where: { id: recetarioId }, include: { versions: { orderBy: { version: "desc" }, take: 1 } } });
  if (!recetario) return fail(404, "Ese recetario no existe.");
  const clean = clip(note, 300);
  const title = recetario.versions[0]?.title ?? "un recetario";

  await db.$transaction(async (tx) => {
    const current = await tx.recetarioAccess.findUnique({ where: { userId_recetarioId: { userId, recetarioId } } });
    if (current && !current.revokedAt) return; // ya lo tiene: nada que hacer
    await tx.recetarioAccess.upsert({
      where: { userId_recetarioId: { userId, recetarioId } },
      create: { userId, recetarioId, source: "manual", grantedBy: admin.id, note: clean },
      update: { source: "manual", grantedBy: admin.id, note: clean, paymentId: null, revokedAt: null, revokedBy: null, revokeReason: null },
    });
    // Si había una solicitud pendiente, queda aprobada por esta vía.
    await tx.payment.updateMany({ where: { userId, recetarioId, kind: "unlock", status: "pending" }, data: { status: "paid", paidAt: new Date(), reviewedBy: admin.id, reviewedAt: new Date() } });
    await notifyUser(tx, userId, { kind: "access_granted", title: `Ya tienes «${title}»`, body: "La tienda te ha activado este recetario.", href: `/recetarios/${recetario.slug}` });
    await logAdminAction(tx, admin.id, userId, "access_grant", { recetarioId, note: clean });
  });
  return { ok: true };
}

/** El admin retira el acceso: queda registrado (quién y por qué), el usuario deja de poder descargar y se le avisa con el motivo. */
export async function revokeAccess(admin: SessionUser, userId: string, recetarioId: string, reason: string): Promise<ServiceResult> {
  const target = await visibleTarget(admin, userId);
  if (!target) return fail(404, "Esa cuenta no existe.");
  const why = reason.trim().slice(0, 500);
  if (why.length < 3) return fail(400, "Escribe el motivo.");
  const recetario = await db.recetario.findUnique({ where: { id: recetarioId }, include: { versions: { orderBy: { version: "desc" }, take: 1 } } });
  if (!recetario) return fail(404, "Ese recetario no existe.");
  const title = recetario.versions[0]?.title ?? "un recetario";

  const done = await db.$transaction(async (tx) => {
    const changed = await tx.recetarioAccess.updateMany({ where: { userId, recetarioId, revokedAt: null }, data: { revokedAt: new Date(), revokedBy: admin.id, revokeReason: why } });
    if (changed.count === 0) return false;
    // Los enlaces de descarga ya emitidos y sin usar dejan de valer en el acto.
    await tx.download.updateMany({ where: { userId, recetarioId, redeemedAt: null, expiresAt: { gt: new Date() } }, data: { expiresAt: new Date() } });
    await notifyUser(tx, userId, { kind: "access_revoked", severity: "warning", title: `Hemos retirado tu acceso a «${title}»`, body: `Motivo: ${why}`, href: "/mi-cuenta/compras" });
    await logAdminAction(tx, admin.id, userId, "access_revoke", { recetarioId, reason: why });
    return true;
  });
  return done ? { ok: true } : fail(409, "Este usuario no tiene ese recetario activo.");
}

export type UserAccessRow = { recetarioId: string; slug: string; title: string; archived: boolean; state: "none" | "active" | "revoked"; source: string | null; since: Date | null; reason: string | null; pendingRequest: boolean };

/** Todos los recetarios (publicados y archivados) con el estado de acceso de un usuario: base de la ficha de admin. */
export async function listUserAccess(admin: SessionUser, userId: string): Promise<ServiceResult<{ rows: UserAccessRow[] }>> {
  if (!(await visibleTarget(admin, userId))) return fail(404, "Esa cuenta no existe.");
  const [recetarios, access, pending] = await Promise.all([
    db.recetario.findMany({ where: { status: { in: ["published", "archived"] } }, include: { versions: { orderBy: { version: "desc" }, take: 1, select: { title: true } } }, orderBy: { createdAt: "asc" } }),
    db.recetarioAccess.findMany({ where: { userId } }),
    db.payment.findMany({ where: { userId, kind: "unlock", status: "pending" }, select: { recetarioId: true } }),
  ]);
  const rows = recetarios.map((r): UserAccessRow => {
    const a = access.find((x) => x.recetarioId === r.id);
    return {
      recetarioId: r.id,
      slug: r.slug,
      title: r.versions[0]?.title ?? r.slug,
      archived: r.status === "archived",
      state: !a ? "none" : a.revokedAt ? "revoked" : "active",
      source: a?.source ?? null,
      since: a ? (a.revokedAt ?? a.createdAt) : null,
      reason: a?.revokeReason ?? null,
      pendingRequest: pending.some((p) => p.recetarioId === r.id),
    };
  });
  return { ok: true, rows };
}

export type UnlockRequestRow = {
  id: string;
  user: { id: string; name: string; email: string } | null;
  recetario: { slug: string | null; title: string };
  status: string;
  method: string | null;
  reference: string | null;
  note: string | null;
  proofType: string | null;
  amountCents: number;
  reason: string | null;
  createdAt: Date;
  reviewedAt: Date | null;
  reviewer: string | null;
};

export const UNLOCK_PAGE_SIZE = 20;

export type UnlockFilters = { status: string; q: string; recetarioId: string; method: string; page: number };

/** Solicitudes de desbloqueo con comprobante, de la más reciente a la más antigua. Filtros: estado, usuario (`q`), recetario y método de pago. */
export async function listUnlockRequests(f: UnlockFilters) {
  const { page } = f;
  let userIds: string[] | undefined;
  if (f.q) {
    const users = await db.user.findMany({
      where: { OR: [{ name: { contains: f.q, mode: "insensitive" } }, { lastName1: { contains: f.q, mode: "insensitive" } }, { lastName2: { contains: f.q, mode: "insensitive" } }, { email: { contains: f.q, mode: "insensitive" } }] },
      select: { id: true },
      take: 200,
    });
    userIds = users.map((u) => u.id);
  }
  const where = {
    kind: "unlock",
    ...(f.status ? { status: f.status } : {}),
    ...(f.recetarioId ? { recetarioId: f.recetarioId } : {}),
    ...(f.method ? { method: f.method } : {}),
    ...(userIds ? { userId: { in: userIds } } : {}),
  };
  const [rows, total] = await Promise.all([
    db.payment.findMany({ where, orderBy: { createdAt: "desc" }, skip: (Math.max(1, page) - 1) * UNLOCK_PAGE_SIZE, take: UNLOCK_PAGE_SIZE }),
    db.payment.count({ where }),
  ]);
  const [users, versions, recetarios, reviewers] = await Promise.all([
    db.user.findMany({ where: { id: { in: rows.map((r) => r.userId) } }, select: { id: true, name: true, lastName1: true, lastName2: true, email: true, anonymizedAt: true } }),
    db.recetarioVersion.findMany({ where: { id: { in: rows.map((r) => r.versionId) } }, select: { id: true, title: true } }),
    db.recetario.findMany({ where: { id: { in: rows.map((r) => r.recetarioId) } }, select: { id: true, slug: true } }),
    db.user.findMany({ where: { id: { in: rows.flatMap((r) => (r.reviewedBy ? [r.reviewedBy] : [])) } }, select: { id: true, name: true, lastName1: true } }),
  ]);
  const items = rows.map((p): UnlockRequestRow => {
    const u = users.find((x) => x.id === p.userId);
    return {
      id: p.id,
      user: u ? { id: u.id, name: u.anonymizedAt ? "Cuenta eliminada" : `${u.name} ${u.lastName1} ${u.lastName2}`.trim(), email: u.anonymizedAt ? "" : u.email } : null,
      recetario: { slug: recetarios.find((r) => r.id === p.recetarioId)?.slug ?? null, title: versions.find((v) => v.id === p.versionId)?.title ?? "Recetario" },
      status: p.status,
      method: p.method,
      reference: p.reference,
      note: p.note,
      proofType: p.proofKey ? p.proofType : null,
      amountCents: p.amountCents,
      reason: p.status === "rejected" ? p.failureReason : null,
      createdAt: p.createdAt,
      reviewedAt: p.reviewedAt,
      reviewer: personName(reviewers.find((r) => r.id === p.reviewedBy) ?? null),
    };
  });
  return { items, total, pageSize: UNLOCK_PAGE_SIZE };
}

export const countPendingUnlocks = () => db.payment.count({ where: { kind: "unlock", status: "pending" } });

/** Comprobante de un pago: solo su dueño o el equipo. `null` si no existe o no es de quien lo pide (mismo 404 en ambos casos). */
export async function readProof(requester: SessionUser, paymentId: string): Promise<{ body: Buffer; type: string } | null> {
  const p = await db.payment.findUnique({ where: { id: paymentId }, select: { userId: true, proofKey: true, proofType: true } });
  if (!p?.proofKey || !p.proofType) return null;
  const staff = requester.role === "admin" || requester.role === "superadmin";
  if (p.userId !== requester.id && !staff) return null;
  try {
    return { body: await storage().getPrivate(p.proofKey), type: p.proofType };
  } catch {
    return null;
  }
}
