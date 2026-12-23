import "server-only";

import { json } from "./request";
import { isAdmin } from "./roles";
import { getSessionUser } from "./session";
import type { SessionUser } from "./types";

/** Para las rutas de administración: devuelve el admin de la sesión o la respuesta de error (401/403) que hay que devolver. */
export async function requireAdmin(): Promise<{ admin: SessionUser } | { error: Response }> {
  const user = await getSessionUser();
  if (!user) return { error: json({ error: "unauthorized" }, { status: 401 }) };
  if (!isAdmin(user.role)) return { error: json({ error: "forbidden" }, { status: 403 }) };
  return { admin: user };
}
