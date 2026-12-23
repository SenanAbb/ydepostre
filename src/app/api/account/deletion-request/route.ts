import { z } from "zod";

import { requestDeletion } from "@/lib/account/lifecycle";
import { confirmPassword, PASSWORD_CHECK_ERRORS } from "@/lib/auth/confirm-password";
import { clientIp, isSameOrigin, json } from "@/lib/auth/request";
import { destroySession, getSessionUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { sendMail } from "@/lib/mail/send";
import { deletionAdminNoticeMail, deletionReceivedMail } from "@/lib/mail/templates";

const Body = z.object({ password: z.string().min(1).max(256), confirm: z.literal("ELIMINAR") });

/**
 * Solicita la eliminación definitiva de la cuenta (RGPD art. 17). No borra nada: deja la solicitud para un admin,
 * suspende la cuenta y avisa por correo a la usuaria y a los admins. Pide la contraseña y escribir ELIMINAR.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ error: "forbidden" }, { status: 403 });
  const user = await getSessionUser();
  if (!user) return json({ error: "unauthorized" }, { status: 401 });
  if (user.role !== "user") {
    return json({ error: "staff_account", message: "Las cuentas de administración no se pueden eliminar desde aquí. Pide a un superadmin que cambie tu rol primero." }, { status: 409 });
  }
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid_data", message: "Escribe ELIMINAR para confirmar." }, { status: 400 });

  const ip = clientIp(request);
  const check = await confirmPassword(user, parsed.data.password, ip);
  if (check !== "ok") return json(PASSWORD_CHECK_ERRORS[check].body, { status: PASSWORD_CHECK_ERRORS[check].status });

  await requestDeletion(user.id, ip);

  // Los avisos no deben impedir que la solicitud quede registrada: si fallan, se anotan en el log.
  const admins = await db.user
    .findMany({ where: { role: { in: ["admin", "superadmin"] }, disabledAt: null, deactivatedAt: null }, select: { email: true } })
    .catch((e) => (console.error("No se pudo leer la lista de admins para avisarles:", e), []));
  const label = `${user.name} ${user.lastName1} (${user.email})`;
  await Promise.allSettled([
    sendMail(deletionReceivedMail(user.email, user.name)),
    ...admins.map((a) => sendMail(deletionAdminNoticeMail(a.email, label))),
  ]).then((results) => results.forEach((r) => r.status === "rejected" && console.error("Aviso de eliminación no enviado:", r.reason)));

  await destroySession();
  return json({ ok: true });
}
