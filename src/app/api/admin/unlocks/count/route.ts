import { guardAdmin } from "@/lib/auth/guards";
import { json } from "@/lib/auth/request";
import { countPendingUnlocks } from "@/lib/unlocks/service";

/** Solicitudes de desbloqueo pendientes (indicador del menú). */
export async function GET(request: Request) {
  const auth = await guardAdmin(request, { mutating: false });
  if ("error" in auth) return auth.error;
  return json({ pending: await countPendingUnlocks() });
}
