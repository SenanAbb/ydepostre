import { z } from "zod";

import { isSameOrigin, json } from "@/lib/auth/request";
import { verifyEmailToken } from "@/lib/auth/verification";

const Body = z.object({ token: z.string().min(1).max(128) });

/** Confirma el correo con el token del enlace. Es un POST (no un GET) para que los antivirus del correo que "abren" los enlaces no lo gasten. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ error: "forbidden" }, { status: 403 });
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ status: "invalid" }, { status: 400 });
  return json({ status: await verifyEmailToken(parsed.data.token) });
}
