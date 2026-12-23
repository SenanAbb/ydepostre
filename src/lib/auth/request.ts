import "server-only";

import { isIP } from "node:net";

/**
 * IP del cliente. Se prefieren las cabeceras que fija la propia plataforma (Vercel) o el proxy de confianza;
 * si solo hay x-forwarded-for se toma el ÚLTIMO valor (el que añadió nuestro proxy; el primero lo controla el cliente).
 * ATENCIÓN: `x-real-ip` y `x-forwarded-for` solo son fiables detrás de un proxy de confianza que los fije (Vercel, nginx).
 * Expuesto directamente a internet, un cliente podría mandar una IP distinta en cada petición y burlar los límites por IP.
 * Se descartan formatos no válidos y las IPv6 con zona (`%`), que Postgres no acepta como inet.
 */
export function clientIp(request: Request): string | null {
  const h = request.headers;
  const candidate =
    h.get("x-vercel-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",").at(-1);
  const ip = candidate?.trim();
  return ip && !ip.includes("%") && isIP(ip) ? ip : null;
}

export const userAgent = (request: Request) => request.headers.get("user-agent")?.slice(0, 300) ?? null;

/**
 * Defensa CSRF para peticiones que cambian estado: el navegador siempre manda Origin en un POST entre sitios,
 * y debe coincidir con el host al que va la petición. (La cookie además es SameSite=Lax.)
 */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

const NO_STORE = { "Cache-Control": "no-store" };

/** Respuesta JSON que nunca se guarda en caché (contiene datos de sesión). */
export const json = (body: unknown, init: ResponseInit & { headers?: Record<string, string> } = {}) =>
  Response.json(body, { ...init, headers: { ...NO_STORE, ...init.headers } });
