import { after } from "next/server";
import { z } from "zod";

import { deliverResetEmail, reserveResetRequest } from "@/lib/auth/password-reset";
import { clientIp, isSameOrigin, json } from "@/lib/auth/request";
import { EMAIL_RE } from "@/lib/validation";

const Body = z.object({ email: z.string().trim().max(254).regex(EMAIL_RE) });

/**
 * Pide el enlace para crear una contraseña nueva. Responde SIEMPRE lo mismo, exista o no la cuenta, y el envío
 * ocurre después de responder (`after`): ni el texto ni el tiempo de respuesta revelan qué correos están registrados.
 * Lo único que puede dar error es el límite por IP, que no depende del correo.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ error: "forbidden" }, { status: 403 });
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid_email", message: "Escribe un correo válido." }, { status: 400 });

  const ip = clientIp(request);
  const email = parsed.data.email.toLowerCase();
  const action = await reserveResetRequest(email, ip);
  if (action === "ip_limit") {
    return json({ error: "too_many_requests", message: "Demasiadas solicitudes desde tu conexión. Inténtalo de nuevo más tarde." }, { status: 429, headers: { "Retry-After": "3600" } });
  }
  if (action === "send") after(() => deliverResetEmail(email, ip));
  return json({ status: "ok" });
}
