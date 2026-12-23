import "server-only";

import { isAdmin } from "./roles";
import { getSessionUser } from "./session";
import type { SessionUser } from "./types";

/**
 * Para las rutas de administración: devuelve el admin de la sesión o la respuesta que hay que devolver.
 * Sin sesión o sin rol responde 404 vacío, igual que una ruta que no existe: no se delata que /api/admin está ahí.
 */
export async function requireAdmin(): Promise<{ admin: SessionUser } | { error: Response }> {
  const user = await getSessionUser();
  if (!user || !isAdmin(user.role)) return { error: new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } }) };
  return { admin: user };
}
