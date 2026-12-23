import { NextResponse, type NextRequest } from "next/server";

import { isAdmin } from "@/lib/auth/roles";
import { SESSION_COOKIE, getSessionUserByToken } from "@/lib/auth/session";

/**
 * /admin y /vista-previa (borradores sin publicar) no existen para quien no sea del equipo: sin sesión o sin rol se responde con el 404 normal de la web
 * (con su código 404 real), antes de renderizar nada. Así no se delata que la ruta está ahí.
 * Es la puerta de entrada; los datos siguen protegidos aparte en cada /api/admin (`requireAdmin`).
 */
export async function proxy(request: NextRequest) {
  const user = await getSessionUserByToken(request.cookies.get(SESSION_COOKIE)?.value);
  if (user && isAdmin(user.role)) return NextResponse.next();
  return NextResponse.rewrite(new URL("/ruta-inexistente", request.url), { status: 404 });
}

export const config = { matcher: ["/admin", "/admin/:path*", "/vista-previa/:path*"] };
