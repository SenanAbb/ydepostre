import "server-only";

import { db } from "@/lib/db";
import { sendMail } from "@/lib/mail/send";
import { HOUR_MS, since } from "@/lib/throttle";
import { verifyEmailMail } from "@/lib/mail/templates";

import { consumeAuthToken, issueAuthToken } from "./tokens";

const VERIFY_TTL_HOURS = 24;
/** Espera mínima entre dos correos de verificación a la misma cuenta. */
export const RESEND_COOLDOWN_SECONDS = 60;
/** Correos de verificación por IP y hora (frena el uso de la web como lanzadera de correo). */
const MAX_PER_IP_PER_HOUR = 10;

export type SendVerification = "sent" | "cooldown" | "ip_limit";

/** Segundos que faltan para poder pedir otro correo de verificación (0 si ya se puede). */
export async function resendWaitSeconds(userId: string): Promise<number> {
  const last = await db.authToken.findFirst({ where: { userId, purpose: "verify_email" }, orderBy: { createdAt: "desc" }, select: { createdAt: true } });
  if (!last) return 0;
  return Math.max(0, Math.ceil((last.createdAt.getTime() + RESEND_COOLDOWN_SECONDS * 1000 - Date.now()) / 1000));
}

/** Emite un token nuevo y envía el correo de verificación. Si el envío falla, borra el token y lanza. */
export async function sendVerificationEmail(user: { id: string; name: string; email: string }, ip: string | null): Promise<SendVerification> {
  const cooldownStart = since(RESEND_COOLDOWN_SECONDS * 1000);
  const [recent, perIp] = await Promise.all([
    db.authToken.count({ where: { userId: user.id, purpose: "verify_email", createdAt: { gte: cooldownStart } } }),
    ip ? db.authToken.count({ where: { ip, purpose: "verify_email", createdAt: { gte: since(HOUR_MS) } } }) : Promise.resolve(0),
  ]);
  if (recent > 0) return "cooldown";
  if (perIp >= MAX_PER_IP_PER_HOUR) return "ip_limit";

  const { token, id } = await issueAuthToken({
    userId: user.id,
    purpose: "verify_email",
    email: user.email,
    ttlMs: VERIFY_TTL_HOURS * HOUR_MS,
    ip,
  });
  try {
    await sendMail(verifyEmailMail(user.email, user.name, token, VERIFY_TTL_HOURS));
  } catch (e) {
    // Si el correo no salió, el token no sirve de nada y no debe activar la espera entre reenvíos.
    await db.authToken.deleteMany({ where: { id } });
    throw e;
  }
  return "sent";
}

/** Confirma el correo con el token del enlace. Solo vale si el correo del token sigue siendo el de la cuenta. */
export async function verifyEmailToken(token: string): Promise<"ok" | "invalid" | "expired"> {
  const result = await consumeAuthToken(token, "verify_email");
  if (result.status !== "ok") return result.status;
  // 0 filas actualizadas: ya estaba verificada (enlace repetido) o cambió de correo; no hay nada más que hacer.
  await db.user.updateMany({
    where: { id: result.userId, email: result.email, emailVerifiedAt: null },
    data: { emailVerifiedAt: new Date() },
  });
  return "ok";
}
