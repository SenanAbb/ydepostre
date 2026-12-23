import { z } from "zod";

import { resetPasswordWithToken } from "@/lib/auth/password-reset";
import { isSameOrigin, json } from "@/lib/auth/request";
import { TOKEN_MAX_LENGTH } from "@/lib/auth/tokens";
import { isPasswordAcceptable } from "@/lib/validation";

const Body = z.object({
  token: z.string().min(1).max(TOKEN_MAX_LENGTH),
  password: z.string().refine(isPasswordAcceptable),
});

/** Cambia la contraseña con el token del correo (un solo uso, caduca). No abre sesión. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ error: "forbidden" }, { status: 403 });
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ status: "weak_password", message: "La contraseña nueva no cumple los requisitos." }, { status: 400 });

  const status = await resetPasswordWithToken(parsed.data.token, parsed.data.password);
  return json({ status }, { status: status === "ok" ? 200 : 400 });
}
