import { z } from "zod";

import { guardAdmin } from "@/lib/auth/guards";
import { json } from "@/lib/auth/request";
import { markStaffRead } from "@/lib/notifications";

const body = z.union([z.object({ id: z.string().uuid() }), z.object({ all: z.literal(true) })]);

/** Marca como leído un aviso (`{ id }`) o todos (`{ all: true }`). */
export async function POST(request: Request) {
  const auth = await guardAdmin(request, { mutating: true });
  if ("error" in auth) return auth.error;
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid" }, { status: 400 });
  await markStaffRead(auth.admin.id, "id" in parsed.data ? parsed.data.id : null);
  return json({ ok: true });
}
