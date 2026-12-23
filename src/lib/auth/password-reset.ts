import "server-only";

import { db } from "@/lib/db";
import { sendMail } from "@/lib/mail/send";
import { passwordChangedMail, resetPasswordMail } from "@/lib/mail/templates";
import { HOUR_MS, MINUTE_MS, purgeOldSometimes, since } from "@/lib/throttle";

import { hashPassword } from "./password";
import { consumeAuthToken, issueAuthToken } from "./tokens";

export const RESET_TTL_MINUTES = 60;
/** Espera mínima entre dos solicitudes del mismo correo. */
const COOLDOWN_MS = MINUTE_MS;
const MAX_PER_EMAIL_PER_HOUR = 3;
/** Solicitudes por IP y hora (frena el uso de la web como lanzadera de correo); tolera una casa o una oficina compartiendo IP. */
const MAX_PER_IP_PER_HOUR = 8;

export type ResetRequest = "ip_limit" | "send" | "skip";

/**
 * Anota la solicitud ANTES de contar (las concurrentes se ven entre sí) y decide qué hacer. El límite depende solo de
 * la IP y del correo ESCRITO, nunca de si la cuenta existe: la respuesta al navegador es igual en todos los casos y
 * no sirve para averiguar qué correos están registrados. "skip" = límite del correo superado: no se envía nada, en silencio.
 * Las solicitudes descartadas por el límite del correo no ocupan la ventana (se borran): quien las lance a propósito
 * no puede mantenerla llena para que la titular se quede sin enlace. Las de la IP sí cuentan.
 */
export async function reserveResetRequest(email: string, ip: string | null): Promise<ResetRequest> {
  const mine = await db.passwordResetRequest.create({ data: { email, ip }, select: { id: true } });
  const [byIp, hour, recent] = await Promise.all([
    ip ? db.passwordResetRequest.count({ where: { ip, createdAt: { gte: since(HOUR_MS) } } }) : Promise.resolve(0),
    db.passwordResetRequest.count({ where: { email, createdAt: { gte: since(HOUR_MS) } } }),
    db.passwordResetRequest.count({ where: { email, createdAt: { gte: since(COOLDOWN_MS) } } }),
  ]);
  purgeOldSometimes((olderThan) => db.passwordResetRequest.deleteMany({ where: { createdAt: { lt: olderThan } } }));
  if (byIp > MAX_PER_IP_PER_HOUR) return "ip_limit";
  if (hour > MAX_PER_EMAIL_PER_HOUR || recent > 1) {
    await db.passwordResetRequest.delete({ where: { id: mine.id } }).catch(() => {});
    return "skip";
  }
  return "send";
}

/**
 * Envía el enlace si el correo tiene una cuenta que pueda recuperarse (no anonimizada ni bloqueada por un admin).
 * Se ejecuta DESPUÉS de responder, para que el tiempo de respuesta no delate si la cuenta existe. Nunca lanza.
 * Los enlaces anteriores siguen valiendo (`keepPending`): pedir otro no invalida el que la usuaria ya tiene en el correo;
 * al usar cualquiera, el cambio de contraseña borra los demás.
 */
export async function deliverResetEmail(email: string, ip: string | null): Promise<void> {
  try {
    const user = await db.user.findUnique({ where: { email }, select: { id: true, name: true, email: true, passwordHash: true, disabledAt: true, anonymizedAt: true } });
    if (!user?.passwordHash || user.disabledAt || user.anonymizedAt) return;

    const { token, id } = await issueAuthToken({ userId: user.id, purpose: "reset_password", email: user.email, ttlMs: RESET_TTL_MINUTES * MINUTE_MS, ip, keepPending: true });
    try {
      await sendMail(resetPasswordMail(user.email, user.name, token, RESET_TTL_MINUTES));
    } catch (e) {
      await db.authToken.deleteMany({ where: { id } });
      throw e;
    }
  } catch (e) {
    console.error("No se pudo enviar el correo de recuperación:", e);
  }
}

export type ResetResult = "ok" | "invalid" | "expired";

/**
 * Cambia la contraseña con el token del correo. Todo en una transacción: gastar el token, guardar la contraseña,
 * cerrar TODAS las sesiones (quien la robó deja de estar dentro) y olvidar el bloqueo por intentos fallidos.
 * El token solo vale mientras el correo de la cuenta sea el mismo al que se envió. No abre sesión: se entra de nuevo.
 * Haber recibido el enlace prueba que el correo es suyo, así que también queda verificado.
 */
export async function resetPasswordWithToken(token: string, newPassword: string): Promise<ResetResult> {
  type Outcome = { status: "ok"; name: string; email: string } | { status: "invalid" | "expired" };
  const outcome = await db.$transaction(
    async (tx): Promise<Outcome> => {
      const claim = await consumeAuthToken(token, "reset_password", tx);
      if (claim.status !== "ok") return claim;

      const user = await tx.user.findUnique({ where: { id: claim.userId } });
      if (!user || user.email !== claim.email || user.disabledAt || user.anonymizedAt) return { status: "invalid" };

      // El hash (bcrypt, ~250 ms) se calcula aquí, ya con un token válido: así un token falso no cuesta CPU.
      const now = new Date();
      await tx.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(newPassword), emailVerifiedAt: user.emailVerifiedAt ?? now } });
      await tx.session.updateMany({ where: { userId: user.id, revokedAt: null }, data: { revokedAt: now } });
      await tx.authToken.deleteMany({ where: { userId: user.id, purpose: "reset_password", usedAt: null } });
      await tx.loginAttempt.deleteMany({ where: { email: user.email, success: false } });
      return { status: "ok", name: user.name, email: user.email };
    },
    { timeout: 20_000 }, // el límite por defecto (5 s) se queda corto si el pooler tiene un pico de latencia
  );
  if (outcome.status !== "ok") return outcome.status;

  // Aviso de seguridad: si no ha sido ella, se entera. Un fallo del correo no deshace el cambio.
  void sendMail(passwordChangedMail(outcome.email, outcome.name)).catch((e) => console.error("No se pudo enviar el aviso de cambio de contraseña:", e));
  return "ok";
}
