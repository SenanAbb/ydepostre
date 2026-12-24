import { z } from "zod";

import { guardAdmin } from "@/lib/auth/guards";
import { json } from "@/lib/auth/request";
import { approveUnlock, rejectUnlock } from "@/lib/unlocks/service";

const Body = z.union([z.object({ action: z.literal("approve") }), z.object({ action: z.literal("reject"), reason: z.string().max(500) })]);

/** Resuelve una solicitud de desbloqueo: aprobar (da el acceso) o rechazar (con motivo). */
export async function POST(request: Request, ctx: RouteContext<"/api/admin/unlocks/[id]">) {
  const auth = await guardAdmin(request, { mutating: true });
  if ("error" in auth) return auth.error;
  const body = Body.safeParse(await request.json().catch(() => null));
  const id = z.uuid().safeParse((await ctx.params).id);
  if (!body.success || !id.success) return json({ error: "invalid_data", message: "Petición no válida." }, { status: 400 });
  const res = body.data.action === "approve" ? await approveUnlock(auth.admin, id.data) : await rejectUnlock(auth.admin, id.data, body.data.reason);
  return res.ok ? json({ ok: true }) : json({ error: "failed", message: res.message }, { status: res.status });
}
