import { z } from "zod";

import { guardAdmin } from "@/lib/auth/guards";
import { json } from "@/lib/auth/request";
import { grantAccess, listUserAccess, revokeAccess } from "@/lib/unlocks/service";

const Body = z.union([
  z.object({ action: z.literal("grant"), recetarioId: z.uuid(), note: z.string().max(300).optional() }),
  z.object({ action: z.literal("revoke"), recetarioId: z.uuid(), reason: z.string().max(500) }),
]);

/** Estado de acceso de un usuario a cada recetario (ficha de usuario del panel). */
export async function GET(request: Request, ctx: RouteContext<"/api/admin/users/[id]/access">) {
  const auth = await guardAdmin(request, { mutating: false });
  if ("error" in auth) return auth.error;
  const id = z.uuid().safeParse((await ctx.params).id);
  if (!id.success) return json({ error: "not_found", message: "Esa cuenta no existe." }, { status: 404 });
  const res = await listUserAccess(auth.admin, id.data);
  return res.ok ? json({ rows: res.rows }) : json({ error: "failed", message: res.message }, { status: res.status });
}

/** Concede (`grant`) o retira (`revoke`, con motivo) el acceso de un usuario a un recetario. */
export async function POST(request: Request, ctx: RouteContext<"/api/admin/users/[id]/access">) {
  const auth = await guardAdmin(request, { mutating: true });
  if ("error" in auth) return auth.error;
  const body = Body.safeParse(await request.json().catch(() => null));
  const id = z.uuid().safeParse((await ctx.params).id);
  if (!body.success || !id.success) return json({ error: "invalid_data", message: "Petición no válida." }, { status: 400 });
  const res =
    body.data.action === "grant"
      ? await grantAccess(auth.admin, id.data, body.data.recetarioId, body.data.note ?? null)
      : await revokeAccess(auth.admin, id.data, body.data.recetarioId, body.data.reason);
  return res.ok ? json({ ok: true }) : json({ error: "failed", message: res.message }, { status: res.status });
}
