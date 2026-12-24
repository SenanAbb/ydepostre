import { json } from "@/lib/auth/request";
import { getActiveSession } from "@/lib/auth/session";
import { countUnreadUser, listUserNotifications } from "@/lib/notifications";

/** Avisos del usuario con sesión (centro de notificaciones de Mi cuenta). */
export async function GET(request: Request) {
  const session = await getActiveSession();
  if (!session) return json({ error: "unauthorized" }, { status: 401 });
  const q = new URL(request.url).searchParams;
  const page = Number(q.get("page") ?? 1);
  const [list, unread] = await Promise.all([listUserNotifications(session.user.id, { unreadOnly: q.get("filter") === "unread", page: Number.isInteger(page) ? page : 1 }), countUnreadUser(session.user.id)]);
  return json({ ...list, unread });
}
