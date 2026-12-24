import { guardAdmin } from "@/lib/auth/guards";
import { json } from "@/lib/auth/request";
import { countUnreadStaff, listStaffNotifications, unreadStaffByKind } from "@/lib/notifications";

/** Centro de notificaciones del equipo: lista paginada (`?filter=unread`, `?kind=`, `?page=`), nº de pendientes y pendientes por tipo. */
export async function GET(request: Request) {
  const auth = await guardAdmin(request, { mutating: false });
  if ("error" in auth) return auth.error;
  const q = new URL(request.url).searchParams;
  const page = Number(q.get("page") ?? 1);
  const [list, unread, counts] = await Promise.all([
    listStaffNotifications(auth.admin.id, { unreadOnly: q.get("filter") === "unread", kind: q.get("kind") || undefined, page: Number.isInteger(page) ? page : 1 }),
    countUnreadStaff(auth.admin.id),
    unreadStaffByKind(auth.admin.id),
  ]);
  return json({ ...list, unread, counts });
}
