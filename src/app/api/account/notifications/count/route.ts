import { json } from "@/lib/auth/request";
import { getActiveSession } from "@/lib/auth/session";
import { countUnreadUser } from "@/lib/notifications";

/** Avisos sin leer del usuario (indicador del menú). */
export async function GET() {
  const session = await getActiveSession();
  if (!session) return json({ error: "unauthorized" }, { status: 401 });
  return json({ unread: await countUnreadUser(session.user.id) });
}
