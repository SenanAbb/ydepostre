import { json } from "@/lib/auth/request";
import { getActiveSession } from "@/lib/auth/session";
import { listUserPayments } from "@/lib/payments/service";

const STATUSES = ["paid", "pending", "rejected", "failed", "refunded"];
const KINDS = ["purchase", "unlock"];

/** Historial de pagos del usuario con sesión, paginado. Filtros: `status`, `kind`, `page`. */
export async function GET(request: Request) {
  const session = await getActiveSession();
  if (!session) return json({ error: "unauthorized" }, { status: 401 });
  const p = new URL(request.url).searchParams;
  const status = p.get("status") ?? "";
  const kind = p.get("kind") ?? "";
  return json(
    await listUserPayments(session.user.id, {
      status: STATUSES.includes(status) ? status : undefined,
      kind: KINDS.includes(kind) ? kind : undefined,
      page: Math.max(1, Math.trunc(Number(p.get("page"))) || 1),
    }),
  );
}
