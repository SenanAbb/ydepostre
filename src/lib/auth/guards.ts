import "server-only";

import { isSameOrigin, json } from "./request";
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

/**
 * Entrada común de las rutas `/api/admin/*`: si la ruta cambia datos (`mutating`) exige mismo origen (defensa CSRF) y
 * después el admin de la sesión. Devuelve el admin o la respuesta que hay que devolver tal cual.
 */
export async function guardAdmin(request: Request, { mutating }: { mutating: boolean }): Promise<{ admin: SessionUser } | { error: Response }> {
  if (mutating && !isSameOrigin(request)) return { error: json({ error: "forbidden" }, { status: 403 }) };
  return requireAdmin();
}
