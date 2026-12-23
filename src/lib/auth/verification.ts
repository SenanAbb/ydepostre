import "server-only";

import { db } from "@/lib/db";
import { sendMail } from "@/lib/mail/send";
import { verifyEmailMail } from "@/lib/mail/templates";

import { consumeAuthToken, issueAuthToken } from "./tokens";

const VERIFY_TTL_HOURS = 24;
/** Espera mínima entre dos correos de verificación a la misma cuenta. */
export const RESEND_COOLDOWN_SECONDS = 60;
/** Correos de verificación por IP y hora (frena el uso de la web como lanzadera de correo). */
const MAX_PER_IP_PER_HOUR = 10;

export type SendVerification = "sent" | "cooldown" | "ip_limit";

/** Emite un token nuevo y envía el correo de verificación. Si el envío falla, borra el token y lanza. */
export async function sendVerificationEmail(user: { id: string; name: string; email: string }, ip: string | null): Promise<SendVerification> {
  const since = new Date(Date.now() - RESEND_COOLDOWN_SECONDS * 1000);
  const [recent, perIp] = await Promise.all([
    db.authToken.count({ where: { userId: user.id, purpose: "verify_email", createdAt: { gte: since } } }),
    ip ? db.authToken.count({ where: { ip, purpose: "verify_email", createdAt: { gte: new Date(Date.now() - 3_600_000) } } }) : Promise.resolve(0),
  ]);
  if (recent > 0) return "cooldown";
  if (perIp >= MAX_PER_IP_PER_HOUR) return "ip_limit";

  const token = await issueAuthToken({
    userId: user.id,
    purpose: "verify_email",
    email: user.email,
    ttlMs: VERIFY_TTL_HOURS * 3_600_000,
    ip,
  });
  try {
    await sendMail(verifyEmailMail(user.email, user.name, token, VERIFY_TTL_HOURS));
  } catch (e) {
    // Si el correo no salió, el token no sirve de nada y no debe activar la espera entre reenvíos.
    await db.authToken.deleteMany({ where: { userId: user.id, purpose: "verify_email", usedAt: null } });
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
