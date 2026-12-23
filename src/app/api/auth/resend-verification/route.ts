import { clientIp, isSameOrigin, json } from "@/lib/auth/request";
import { getSessionUser } from "@/lib/auth/session";
import { RESEND_COOLDOWN_SECONDS, sendVerificationEmail } from "@/lib/auth/verification";

/** Reenvía el correo de verificación a la cuenta de la sesión actual. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ error: "forbidden" }, { status: 403 });
  const user = await getSessionUser();
  if (!user) return json({ error: "unauthorized" }, { status: 401 });
  if (user.emailVerified) return json({ status: "already_verified" });

  try {
    const result = await sendVerificationEmail(user, clientIp(request));
    if (result === "cooldown") {
      return json({ status: "cooldown", message: "Ya te lo hemos enviado hace un momento. Espera un minuto antes de pedir otro." }, { status: 429, headers: { "Retry-After": String(RESEND_COOLDOWN_SECONDS) } });
    }
    if (result === "ip_limit") return json({ status: "ip_limit", message: "Demasiados correos desde tu conexión. Inténtalo más tarde." }, { status: 429 });
    return json({ status: "sent" });
  } catch (e) {
    console.error("No se pudo enviar el correo de verificación:", e);
    return json({ status: "error", message: "No hemos podido enviar el correo. Inténtalo de nuevo en un momento." }, { status: 502 });
  }
}
