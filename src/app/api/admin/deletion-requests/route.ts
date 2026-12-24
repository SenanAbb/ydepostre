import { guardAdmin } from "@/lib/auth/guards";
import { json } from "@/lib/auth/request";
import { db } from "@/lib/db";

/** Plazo legal para resolver (RGPD: un mes). */
const LEGAL_DAYS = 30;
const PAGE_SIZE = 10;
const STATUSES = ["pending", "completed", "rejected", "cancelled"] as const;

/**
 * Solicitudes de eliminación, paginadas (pendientes primero, de la más antigua a la más reciente). Filtros: `status`, `q` (nombre o correo)
 * y `page`. Incluye `summary` con las pendientes totales y las urgentes (menos de 7 días), que usa el Resumen. Solo admins.
 */
export async function GET(request: Request) {
  const auth = await guardAdmin(request, { mutating: false });
  if ("error" in auth) return auth.error;
  const params = new URL(request.url).searchParams;
  const page = Math.max(1, Math.trunc(Number(params.get("page"))) || 1);
  const status = STATUSES.find((s) => s === params.get("status"));
  const q = params.get("q")?.trim().slice(0, 80);
  const where = {
    ...(status ? { status } : {}),
    ...(q ? { user: { OR: [{ name: { contains: q, mode: "insensitive" as const } }, { lastName1: { contains: q, mode: "insensitive" as const } }, { lastName2: { contains: q, mode: "insensitive" as const } }, { email: { contains: q, mode: "insensitive" as const } }] } } : {}),
  };
  const now = Date.now();
  const [rows, total, pending, urgent] = await Promise.all([
    db.accountDeletionRequest.findMany({
      where,
      orderBy: [{ status: "asc" }, { requestedAt: "asc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { user: { select: { name: true, lastName1: true, lastName2: true, email: true, anonymizedAt: true, createdAt: true } }, resolver: { select: { name: true } } },
    }),
    db.accountDeletionRequest.count({ where }),
    db.accountDeletionRequest.count({ where: { status: "pending" } }),
    db.accountDeletionRequest.count({ where: { status: "pending", requestedAt: { lte: new Date(now - (LEGAL_DAYS - 7) * 86_400_000) } } }),
  ]);
  return json({
    total,
    pageSize: PAGE_SIZE,
    summary: { pending, urgent },
    requests: rows.map((r) => ({
      id: r.id,
      status: r.status,
      requestedAt: r.requestedAt,
      resolvedAt: r.resolvedAt,
      resolvedBy: r.resolver?.name ?? null,
      note: r.note,
      // Si ya está anonimizada, no se devuelve ningún dato personal.
      user: r.user.anonymizedAt ? null : { name: r.user.name, lastName1: r.user.lastName1, lastName2: r.user.lastName2, email: r.user.email, memberSince: r.user.createdAt },
      daysLeft: r.status === "pending" ? Math.ceil(LEGAL_DAYS - (now - r.requestedAt.getTime()) / 86_400_000) : null,
    })),
  });
}
