import { json } from "@/lib/auth/request";
import { getActiveSession } from "@/lib/auth/session";
import { listUserPayments } from "@/lib/payments/service";

/** Historial de pagos del usuario con sesión. */
export async function GET() {
  const session = await getActiveSession();
  if (!session) return json({ error: "unauthorized" }, { status: 401 });
  return json({ payments: await listUserPayments(session.user.id) });
}
