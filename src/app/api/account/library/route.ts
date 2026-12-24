import { json } from "@/lib/auth/request";
import { getActiveSession } from "@/lib/auth/session";
import { listAccessStates, listLibrary } from "@/lib/payments/service";

/** Recetarios a los que tiene acceso el usuario con sesión. */
export async function GET() {
  const session = await getActiveSession();
  if (!session) return json({ error: "unauthorized" }, { status: 401 });
  const [items, states] = await Promise.all([listLibrary(session.user.id), listAccessStates(session.user.id)]);
  return json({ items, ...states });
}
