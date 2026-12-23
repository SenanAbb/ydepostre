import { guardAdmin } from "@/lib/auth/guards";
import { json } from "@/lib/auth/request";
import { db } from "@/lib/db";

/** Plazo legal para resolver (RGPD: un mes). */
const LEGAL_DAYS = 30;

/** Lista las solicitudes de eliminación (pendientes primero, de la más antigua a la más reciente). Solo admins. */
export async function GET(request: Request) {
  const auth = await guardAdmin(request, { mutating: false });
  if ("error" in auth) return auth.error;

  const rows = await db.accountDeletionRequest.findMany({
    orderBy: [{ status: "asc" }, { requestedAt: "asc" }],
    take: 200,
    include: { user: { select: { name: true, lastName1: true, lastName2: true, email: true, anonymizedAt: true, createdAt: true } }, resolver: { select: { name: true } } },
  });
  const now = Date.now();
  return json({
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
