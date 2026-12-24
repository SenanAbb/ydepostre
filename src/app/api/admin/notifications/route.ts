import { guardAdmin } from "@/lib/auth/guards";
import { json } from "@/lib/auth/request";
import { countUnreadStaff, listStaffNotifications } from "@/lib/notifications";

/** Centro de notificaciones del equipo: lista (`?filter=unread` solo pendientes) y nº de pendientes. */
export async function GET(request: Request) {
  const auth = await guardAdmin(request, { mutating: false });
  if ("error" in auth) return auth.error;
  const unreadOnly = new URL(request.url).searchParams.get("filter") === "unread";
  const [items, unread] = await Promise.all([listStaffNotifications(auth.admin.id, { unreadOnly }), countUnreadStaff(auth.admin.id)]);
  return json({ items, unread });
}
