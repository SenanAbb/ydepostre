import { json } from "@/lib/auth/request";
import { getActiveSession } from "@/lib/auth/session";
import { listLibrary } from "@/lib/payments/service";

/** Recetarios a los que tiene acceso el usuario con sesión. */
export async function GET() {
  const session = await getActiveSession();
  if (!session) return json({ error: "unauthorized" }, { status: 401 });
  return json({ items: await listLibrary(session.user.id) });
}
