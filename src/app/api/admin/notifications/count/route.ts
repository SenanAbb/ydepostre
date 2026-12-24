import { guardAdmin } from "@/lib/auth/guards";
import { json } from "@/lib/auth/request";
import { countUnreadStaff } from "@/lib/notifications";

/** Avisos sin leer de este admin (para el indicador del menú). */
export async function GET(request: Request) {
  const auth = await guardAdmin(request, { mutating: false });
  if ("error" in auth) return auth.error;
  return json({ unread: await countUnreadStaff(auth.admin.id) });
}
