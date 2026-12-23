import { json } from "@/lib/auth/request";
import { getSessionUser } from "@/lib/auth/session";
import { db } from "@/lib/db";

/**
 * Historial de las solicitudes de eliminación de la propia cuenta, con el motivo si un admin la rechazó.
 * Solo devuelve lo de la usuaria con sesión: nunca datos de quien resolvió ni de otras cuentas.
 */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return json({ error: "unauthorized" }, { status: 401 });
  const rows = await db.accountDeletionRequest.findMany({
    where: { userId: user.id },
    orderBy: { requestedAt: "desc" },
    take: 20,
    select: { id: true, status: true, requestedAt: true, resolvedAt: true, note: true },
  });
  return json({ requests: rows.map((r) => ({ ...r, note: r.status === "rejected" ? r.note : null })) });
}
