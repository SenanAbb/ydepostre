/** Mensaje único cuando no hay conexión o el servidor no responde algo legible. */
export const NETWORK_ERROR = "No hemos podido conectar. Inténtalo de nuevo en un momento.";

/** Respuesta de la API ya leída. `data` siempre es un objeto (vacío si el cuerpo no era JSON); `message` es el texto para la usuaria. */
export type ApiResult<T> = { ok: boolean; status: number; data: Partial<T> & { message?: string; error?: string } };

async function request<T>(url: string, init: RequestInit): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, init);
    const data = (await res.json().catch(() => ({}))) as ApiResult<T>["data"];
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: { message: NETWORK_ERROR } as ApiResult<T>["data"] };
  }
}

/**
 * Llamada JSON al propio servidor (POST por defecto). NUNCA lanza: un fallo de red devuelve `ok: false` con
 * `NETWORK_ERROR` como mensaje, así que los formularios no necesitan su `try/catch`.
 */
export function sendJson<T = object>(url: string, body?: unknown, method: "POST" | "PUT" | "PATCH" | "DELETE" = "POST"): Promise<ApiResult<T>> {
  return request<T>(url, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

/** Lectura (GET, sin caché) con el mismo formato y la misma garantía que `sendJson`: nunca lanza. */
export function getJson<T = object>(url: string): Promise<ApiResult<T>> {
  return request<T>(url, { cache: "no-store" });
}

/** Como `sendJson`, pero con un cuerpo cualquiera (p. ej. un fichero) y su `Content-Type`. Nunca lanza. */
export function sendBody<T = object>(url: string, body: BodyInit, contentType: string, method: "PUT" | "POST" = "PUT"): Promise<ApiResult<T>> {
  return request<T>(url, { method, headers: { "Content-Type": contentType }, body });
}
