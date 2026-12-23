import "server-only";

import { db } from "@/lib/db";
import { MINUTE_MS, purgeOldSometimes, since } from "@/lib/throttle";

const WINDOW_MS = 15 * MINUTE_MS;
/** Fallos permitidos en la ventana, por cuenta (correo) y por IP. */
const MAX_FAILS_PER_EMAIL = 5;
const MAX_FAILS_PER_IP = 20;

export const RETRY_AFTER_SECONDS = WINDOW_MS / 1000;

/**
 * Anota el intento ANTES de comprobar la contraseña (como fallo provisional) y cuenta después. Así las peticiones
 * concurrentes se ven unas a otras y no pueden pasar todas el límite a la vez mientras bcrypt tarda.
 * Devuelve true si se supera el límite (el intento queda anotado igualmente). Si la contraseña resulta correcta,
 * completeLogin() borra los fallos provisionales de la cuenta.
 */
export async function reserveLoginAttempt(email: string, ip: string | null): Promise<{ blocked: boolean }> {
  await db.loginAttempt.create({ data: { email, ip, success: false } });
  const windowStart = since(WINDOW_MS);
  const [byEmail, byIp] = await Promise.all([
    db.loginAttempt.count({ where: { email, success: false, createdAt: { gte: windowStart } } }),
    ip ? db.loginAttempt.count({ where: { ip, success: false, createdAt: { gte: windowStart } } }) : Promise.resolve(0),
  ]);
  purgeOldSometimes((olderThan) => db.loginAttempt.deleteMany({ where: { createdAt: { lt: olderThan } } }));
  return { blocked: byEmail > MAX_FAILS_PER_EMAIL || byIp > MAX_FAILS_PER_IP };
}

/** Intentos de registro por IP y hora, contando TODOS (también los que acaban en «correo ya registrado»). */
const MAX_REGISTER_ATTEMPTS_PER_IP = 10;
/** Marca de los intentos de registro en `login_attempts` (con `success: true` para que no cuenten como fallos de acceso). */
const REGISTER_MARK = "registro@intentos.invalid";

/** Anota un intento de registro de esta IP y dice si supera el límite. Se llama ANTES del hash de la contraseña. */
export async function reserveRegisterAttempt(ip: string | null): Promise<{ blocked: boolean }> {
  if (!ip) return { blocked: false };
  await db.loginAttempt.create({ data: { email: REGISTER_MARK, ip, success: true } });
  const count = await db.loginAttempt.count({ where: { email: REGISTER_MARK, ip, createdAt: { gte: since(60 * MINUTE_MS) } } });
  return { blocked: count > MAX_REGISTER_ATTEMPTS_PER_IP };
}
