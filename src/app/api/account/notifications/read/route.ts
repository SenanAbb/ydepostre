import { z } from "zod";

import { isSameOrigin, json } from "@/lib/auth/request";
import { getActiveSession } from "@/lib/auth/session";
import { markUserRead } from "@/lib/notifications";

const body = z.union([z.object({ id: z.string().uuid() }), z.object({ all: z.literal(true) })]);

/** Marca como leído un aviso del usuario (`{ id }`) o todos (`{ all: true }`). */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ error: "forbidden" }, { status: 403 });
  const session = await getActiveSession();
  if (!session) return json({ error: "unauthorized" }, { status: 401 });
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid" }, { status: 400 });
  await markUserRead(session.user.id, "id" in parsed.data ? parsed.data.id : null);
  return json({ ok: true });
}
