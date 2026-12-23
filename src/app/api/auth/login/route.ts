import { z } from "zod";

import { verifyPassword } from "@/lib/auth/password";
import { reserveLoginAttempt, RETRY_AFTER_SECONDS } from "@/lib/auth/rate-limit";
import { clientIp, isSameOrigin, json, userAgent } from "@/lib/auth/request";
import { completeLogin, toSessionUser } from "@/lib/auth/session";
import { db } from "@/lib/db";

const Body = z.object({
  email: z.string().trim().toLowerCase().min(3).max(254),
  password: z.string().min(1).max(256),
});

/** Mensaje único para cualquier fallo de credenciales: no revela si el correo existe ni cuál de los dos falló. */
const INVALID = { error: "invalid_credentials", message: "Correo o contraseña incorrectos." } as const;

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ error: "forbidden" }, { status: 403 });

  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json(INVALID, { status: 400 });
  const { email, password } = parsed.data;
  const ip = clientIp(request);

  if ((await reserveLoginAttempt(email, ip)).blocked) {
    return json(
      { error: "too_many_attempts", message: "Demasiados intentos. Inténtalo de nuevo en unos minutos." },
      { status: 429, headers: { "Retry-After": String(RETRY_AFTER_SECONDS) } },
    );
  }

  const user = await db.user.findUnique({ where: { email } });
  // Siempre se compara contraseña (con hash de relleno si no hay cuenta): mismo tiempo de respuesta.
  const passwordOk = await verifyPassword(password, user?.passwordHash);
  if (!user || !passwordOk || user.anonymizedAt) return json(INVALID, { status: 401 });
  // Solo se llega aquí con la contraseña correcta, así que avisar del bloqueo o la suspensión no revela nada a un tercero
  // (quien no conoce la contraseña sigue viendo el mensaje genérico).
  if (user.disabledAt) {
    return json({ error: "account_blocked", message: "Tu cuenta está bloqueada. Contacta con un administrador para que la revise." }, { status: 403 });
  }
  if (user.deactivatedAt) {
    return json(
      {
        error: "account_suspended",
        message: user.deletionRequestedAt
          ? "Tu cuenta está suspendida y tienes una solicitud de eliminación en curso. Si la reactivas, se cancelará."
          : "Tu cuenta está suspendida. ¿Quieres reactivarla?",
      },
      { status: 403 },
    );
  }

  await completeLogin(user.id, email, { ip, userAgent: userAgent(request) });
  return json({ user: toSessionUser(user) });
}
