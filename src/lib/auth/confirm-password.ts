import "server-only";

import { db } from "@/lib/db";

import { verifyPassword } from "./password";
import { reserveLoginAttempt } from "./rate-limit";

export type PasswordCheck = "ok" | "wrong" | "blocked";

/**
 * Reconfirma la contraseña de una usuaria con sesión antes de una acción delicada (cambiar contraseña, suspender
 * o eliminar la cuenta). Comparte el límite de intentos del login: una sesión robada no sirve para adivinarla.
 * Si acierta, olvida los fallos provisionales de la cuenta.
 */
export async function confirmPassword(user: { id: string; email: string }, password: string, ip: string | null): Promise<PasswordCheck> {
  if ((await reserveLoginAttempt(user.email, ip)).blocked) return "blocked";
  const row = await db.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
  if (!(await verifyPassword(password, row?.passwordHash))) return "wrong";
  await db.loginAttempt.deleteMany({ where: { email: user.email, success: false } });
  return "ok";
}

/** Respuestas HTTP comunes de un `PasswordCheck` fallido. */
export const PASSWORD_CHECK_ERRORS = {
  wrong: { body: { error: "wrong_password", message: "La contraseña no es correcta." }, status: 400 },
  blocked: { body: { error: "too_many_attempts", message: "Demasiados intentos. Inténtalo de nuevo en unos minutos." }, status: 429 },
} as const;
