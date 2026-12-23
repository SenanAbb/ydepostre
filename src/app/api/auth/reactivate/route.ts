import { z } from "zod";

import { reactivateAccount } from "@/lib/account/lifecycle";
import { verifyPassword } from "@/lib/auth/password";
import { reserveLoginAttempt, RETRY_AFTER_SECONDS } from "@/lib/auth/rate-limit";
import { clientIp, isSameOrigin, json, userAgent } from "@/lib/auth/request";
import { completeLogin, toSessionUser } from "@/lib/auth/session";
import { db } from "@/lib/db";

const Body = z.object({ email: z.string().trim().toLowerCase().min(3).max(254), password: z.string().min(1).max(256) });
const INVALID = { error: "invalid_credentials", message: "Correo o contraseña incorrectos." } as const;

/** Reactiva una cuenta suspendida por su dueña (con sus credenciales), cancela una eliminación pendiente y abre sesión. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ error: "forbidden" }, { status: 403 });
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json(INVALID, { status: 400 });
  const { email, password } = parsed.data;
  const ip = clientIp(request);

  if ((await reserveLoginAttempt(email, ip)).blocked) {
    return json({ error: "too_many_attempts", message: "Demasiados intentos. Inténtalo de nuevo en unos minutos." }, { status: 429, headers: { "Retry-After": String(RETRY_AFTER_SECONDS) } });
  }
  const user = await db.user.findUnique({ where: { email } });
  const passwordOk = await verifyPassword(password, user?.passwordHash);
  // Solo se reactivan las suspendidas por su dueña: ni bloqueadas por un admin ni ya anonimizadas.
  if (!user || !passwordOk || user.disabledAt || user.anonymizedAt || !user.deactivatedAt) return json(INVALID, { status: 401 });

  await reactivateAccount(user.id);
  await completeLogin(user.id, email, { ip, userAgent: userAgent(request) });
  return json({ user: toSessionUser(user) });
}
