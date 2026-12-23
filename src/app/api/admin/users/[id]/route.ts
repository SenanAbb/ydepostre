import { z } from "zod";

import { logAdminAction } from "@/lib/account/admin-users";
import { requireAdmin } from "@/lib/auth/guards";
import { isSameOrigin, json } from "@/lib/auth/request";
import { canChangeRole, canSetBlocked, isSuperadmin } from "@/lib/auth/roles";
import { ROLES } from "@/lib/auth/types";
import { db } from "@/lib/db";

const Body = z.union([z.object({ role: z.enum(ROLES) }), z.object({ blocked: z.boolean() })]);

const FORBIDDEN = { error: "forbidden", message: "No tienes permiso para hacer este cambio con esta cuenta." } as const;

/**
 * Cambia el rol de una cuenta o la bloquea/desbloquea. Las reglas (quién puede qué) viven en `lib/auth/roles.ts` y se
 * comprueban aquí, en servidor: la interfaz solo oculta botones. Cada cambio queda en `admin_actions`.
 */
export async function PATCH(request: Request, ctx: RouteContext<"/api/admin/users/[id]">) {
  if (!isSameOrigin(request)) return json({ error: "forbidden" }, { status: 403 });
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid_data", message: "Petición no válida." }, { status: 400 });

  const parsedId = z.uuid().safeParse((await ctx.params).id);
  if (!parsedId.success) return json({ error: "not_found", message: "Esa cuenta no existe." }, { status: 404 });
  const id = parsedId.data;
  const target = await db.user.findUnique({ where: { id }, select: { id: true, role: true, disabledAt: true, anonymizedAt: true } });
  // Los superadmin no existen para un admin: mismo 404 que una cuenta inexistente.
  if (!target || target.anonymizedAt || (target.role === "superadmin" && !isSuperadmin(auth.admin.role))) return json({ error: "not_found", message: "Esa cuenta no existe." }, { status: 404 });
  const admin = auth.admin;

  if ("role" in parsed.data) {
    const next = parsed.data.role;
    if (!canChangeRole(admin, target, next)) return json(FORBIDDEN, { status: 403 });
    await db.$transaction([
      db.user.update({ where: { id }, data: { role: next } }),
      logAdminAction(db, admin.id, id, "role_change", { from: target.role, to: next }),
    ]);
    return json({ ok: true });
  }

  const { blocked } = parsed.data;
  if (!canSetBlocked(admin, target, blocked)) return json(FORBIDDEN, { status: 403 });
  if (blocked === (target.disabledAt !== null)) return json({ ok: true });
  await db.$transaction([
    db.user.update({ where: { id }, data: { disabledAt: blocked ? new Date() : null } }),
    // Bloquear cierra sus sesiones abiertas al instante.
    ...(blocked ? [db.session.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } })] : []),
    logAdminAction(db, admin.id, id, blocked ? "block" : "unblock"),
  ]);
  return json({ ok: true });
}
