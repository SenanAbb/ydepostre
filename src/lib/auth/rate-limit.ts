import "server-only";

import { db } from "@/lib/db";

const WINDOW_MS = 15 * 60 * 1000;
/** Fallos permitidos en la ventana, por cuenta (correo) y por IP. */
const MAX_FAILS_PER_EMAIL = 5;
const MAX_FAILS_PER_IP = 20;
/** Los intentos antiguos no sirven para nada: se purgan de vez en cuando para que la tabla no crezca sin límite. */
const PURGE_AFTER_MS = 30 * 24 * 60 * 60 * 1000;
const PURGE_PROBABILITY = 0.01;

export const RETRY_AFTER_SECONDS = WINDOW_MS / 1000;

/**
 * Anota el intento ANTES de comprobar la contraseña (como fallo provisional) y cuenta después. Así las peticiones
 * concurrentes se ven unas a otras y no pueden pasar todas el límite a la vez mientras bcrypt tarda.
 * Devuelve true si se supera el límite (el intento queda anotado igualmente). Si la contraseña resulta correcta,
 * completeLogin() borra los fallos provisionales de la cuenta.
 */
export async function reserveLoginAttempt(email: string, ip: string | null): Promise<{ blocked: boolean }> {
  await db.loginAttempt.create({ data: { email, ip, success: false } });
  const since = new Date(Date.now() - WINDOW_MS);
  const [byEmail, byIp] = await Promise.all([
    db.loginAttempt.count({ where: { email, success: false, createdAt: { gte: since } } }),
    ip ? db.loginAttempt.count({ where: { ip, success: false, createdAt: { gte: since } } }) : Promise.resolve(0),
  ]);
  if (Math.random() < PURGE_PROBABILITY) {
    void db.loginAttempt.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - PURGE_AFTER_MS) } } }).catch(() => {});
  }
  return { blocked: byEmail > MAX_FAILS_PER_EMAIL || byIp > MAX_FAILS_PER_IP };
}
