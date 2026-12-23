import { z } from "zod";

import { confirmPassword, PASSWORD_CHECK_ERRORS } from "@/lib/auth/confirm-password";
import { hashPassword } from "@/lib/auth/password";
import { clientIp, isSameOrigin, json } from "@/lib/auth/request";
import { getActiveSession } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { isPasswordAcceptable } from "@/lib/validation";

const Body = z.object({
  current: z.string().min(1).max(256),
  next: z.string().refine(isPasswordAcceptable),
});

/** Cambia la contraseña de la sesión actual (pide la actual) y cierra todas las demás sesiones de la cuenta. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ error: "forbidden" }, { status: 403 });
  const session = await getActiveSession();
  if (!session) return json({ error: "unauthorized" }, { status: 401 });

  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid_data", message: "La contraseña nueva no cumple los requisitos." }, { status: 400 });

  const check = await confirmPassword(session.user, parsed.data.current, clientIp(request));
  if (check !== "ok") return json(PASSWORD_CHECK_ERRORS[check].body, { status: PASSWORD_CHECK_ERRORS[check].status });

  await db.$transaction([
    db.user.update({ where: { id: session.user.id }, data: { passwordHash: await hashPassword(parsed.data.next) } }),
    db.authToken.deleteMany({ where: { userId: session.user.id, purpose: "reset_password", usedAt: null } }),
    db.session.updateMany({ where: { userId: session.user.id, id: { not: session.id }, revokedAt: null }, data: { revokedAt: new Date() } }),
  ]);
  return json({ ok: true });
}
