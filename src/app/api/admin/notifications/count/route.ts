import { guardAdmin } from "@/lib/auth/guards";
import { json } from "@/lib/auth/request";
import { countStaffAttention, countUnreadStaff } from "@/lib/notifications";

/** Avisos sin leer de este admin (`unread`, para el centro de notificaciones) y lo que pide atención (`attention`, para el indicador de la navegación). */
export async function GET(request: Request) {
  const auth = await guardAdmin(request, { mutating: false });
  if ("error" in auth) return auth.error;
  const [unread, attention] = await Promise.all([countUnreadStaff(auth.admin.id), countStaffAttention(auth.admin.id)]);
  return json({ unread, attention });
}
