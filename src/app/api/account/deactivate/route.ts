import { z } from "zod";

import { deactivateAccount } from "@/lib/account/lifecycle";
import { confirmPassword, PASSWORD_CHECK_ERRORS } from "@/lib/auth/confirm-password";
import { clientIp, isSameOrigin, json } from "@/lib/auth/request";
import { destroySession, getSessionUser } from "@/lib/auth/session";

const Body = z.object({ password: z.string().min(1).max(256) });

/** Suspensión voluntaria de la cuenta (pide la contraseña). Cierra todas las sesiones, también la actual. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ error: "forbidden" }, { status: 403 });
  const user = await getSessionUser();
  if (!user) return json({ error: "unauthorized" }, { status: 401 });
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid_data" }, { status: 400 });

  const ip = clientIp(request);
  const check = await confirmPassword(user, parsed.data.password, ip);
  if (check !== "ok") return json(PASSWORD_CHECK_ERRORS[check].body, { status: PASSWORD_CHECK_ERRORS[check].status });

  await deactivateAccount(user.id, ip);
  await destroySession();
  return json({ ok: true });
}
