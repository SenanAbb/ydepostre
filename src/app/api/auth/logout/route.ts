import { isSameOrigin, json } from "@/lib/auth/request";
import { destroySession } from "@/lib/auth/session";

/** Cierra la sesión: revoca la fila en la BD y borra la cookie. Siempre responde igual, haya o no sesión. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ error: "forbidden" }, { status: 403 });
  await destroySession();
  return json({ ok: true });
}
