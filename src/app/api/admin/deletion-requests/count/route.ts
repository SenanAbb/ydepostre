import { guardAdmin } from "@/lib/auth/guards";
import { json } from "@/lib/auth/request";
import { db } from "@/lib/db";

/** Cuántas solicitudes de eliminación esperan respuesta (para el aviso numérico del menú). Solo admins. */
export async function GET(request: Request) {
  const auth = await guardAdmin(request, { mutating: false });
  if ("error" in auth) return auth.error;
  return json({ pending: await db.accountDeletionRequest.count({ where: { status: "pending" } }) });
}
