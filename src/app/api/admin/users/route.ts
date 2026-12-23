import { PAGE_SIZE, USER_STATUSES, usersWhere, type UserStatus } from "@/lib/account/admin-users";
import { guardAdmin } from "@/lib/auth/guards";
import { json } from "@/lib/auth/request";
import { db } from "@/lib/db";

/** Lista de cuentas con búsqueda (nombre, apellidos, correo), filtro por rol y estado, y paginación. Solo admins. */
export async function GET(request: Request) {
  const auth = await guardAdmin(request, { mutating: false });
  if ("error" in auth) return auth.error;

  const params = new URL(request.url).searchParams;
  const q = (params.get("q") ?? "").trim().slice(0, 80);
  const status = USER_STATUSES.find((s) => s === params.get("status")) ?? ("all" satisfies UserStatus);
  const page = Math.max(1, Math.min(10_000, Number.parseInt(params.get("page") ?? "1", 10) || 1));
  const where = usersWhere(auth.admin.role, q, params.get("role"), status);

  const [total, rows] = await Promise.all([
    db.user.count({ where }),
    db.user.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true, name: true, lastName1: true, lastName2: true, email: true, phone: true, role: true,
        emailVerifiedAt: true, disabledAt: true, deactivatedAt: true, deletionRequestedAt: true, anonymizedAt: true,
        createdAt: true, lastLoginAt: true,
        deletionRequests: { where: { status: "pending" }, select: { id: true, requestedAt: true }, take: 1 },
      },
    }),
  ]);

  return json({
    total,
    page,
    pageSize: PAGE_SIZE,
    users: rows.map(({ emailVerifiedAt, disabledAt, deactivatedAt, deletionRequestedAt, anonymizedAt, deletionRequests, ...u }) => ({
      ...u,
      // Solicitud de eliminación pendiente (si la hay): la ficha deja resolverla desde ahí.
      deletionRequest: deletionRequests[0] ? { ...deletionRequests[0], daysLeft: Math.ceil(30 - (Date.now() - deletionRequests[0].requestedAt.getTime()) / 86_400_000) } : null,
      emailVerified: emailVerifiedAt !== null,
      blocked: disabledAt !== null,
      suspended: deactivatedAt !== null,
      deletionRequested: deletionRequestedAt !== null,
      anonymized: anonymizedAt !== null,
    })),
  });
}
