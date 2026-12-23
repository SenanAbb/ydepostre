import { z } from "zod";

import { anonymizeAccount } from "@/lib/account/lifecycle";
import { requireAdmin } from "@/lib/auth/guards";
import { isSameOrigin, json } from "@/lib/auth/request";
import { db } from "@/lib/db";
import { sendMail } from "@/lib/mail/send";
import { deletionCompletedMail, deletionRejectedMail } from "@/lib/mail/templates";

const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("complete") }),
  z.object({ action: z.literal("reject"), note: z.string().trim().min(3).max(500) }),
]);

/** Resuelve una solicitud: `complete` anonimiza la cuenta; `reject` la deja suspendida y explica el motivo. Solo admins. */
export async function POST(request: Request, ctx: RouteContext<"/api/admin/deletion-requests/[id]">) {
  if (!isSameOrigin(request)) return json({ error: "forbidden" }, { status: 403 });
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid_data", message: "Indica el motivo del rechazo (mínimo 3 caracteres)." }, { status: 400 });

  const id = z.uuid().safeParse((await ctx.params).id);
  if (!id.success) return json({ error: "not_pending", message: "Esa solicitud no existe." }, { status: 404 });
  const req = await db.accountDeletionRequest.findUnique({ where: { id: id.data }, include: { user: true } });
  if (!req || req.status !== "pending") return json({ error: "not_pending", message: "Esa solicitud ya está resuelta." }, { status: 409 });
  // Una cuenta de administración no se anonimiza: antes hay que quitarle el rol (evita quedarse sin admins por accidente).
  if (req.user.role !== "user") return json({ error: "staff_account", message: "Es una cuenta de administración: cambia su rol antes de eliminarla." }, { status: 409 });

  // Se captura antes de anonimizar: después el correo y el nombre ya no existen.
  const { email, name } = req.user;
  if (parsed.data.action === "complete") {
    if (!(await anonymizeAccount(id.data, req.userId, auth.admin.id))) {
      return json({ error: "not_pending", message: "Esa solicitud ya no está pendiente (el usuario la ha cancelado o ya está resuelta)." }, { status: 409 });
    }
    await sendMail(deletionCompletedMail(email, name)).catch((e) => console.error("Correo de eliminación no enviado:", e));
  } else {
    const { note } = parsed.data;
    // Condicional a «pendiente»: si la usuaria canceló a la vez, el rechazo no pisa esa cancelación.
    const rejected = await db.$transaction(async (tx) => {
      const done = await tx.accountDeletionRequest.updateMany({ where: { id: id.data, status: "pending" }, data: { status: "rejected", resolvedAt: new Date(), resolvedBy: auth.admin.id, note } });
      if (done.count !== 1) return false;
      await tx.user.update({ where: { id: req.userId }, data: { deletionRequestedAt: null } });
      return true;
    });
    if (!rejected) return json({ error: "not_pending", message: "Esa solicitud ya no está pendiente (el usuario la ha cancelado o ya está resuelta)." }, { status: 409 });
    await sendMail(deletionRejectedMail(email, name, note)).catch((e) => console.error("Correo de rechazo no enviado:", e));
  }
  return json({ ok: true });
}
