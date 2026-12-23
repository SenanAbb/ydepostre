import { PersonSchema } from "@/lib/auth/person-schema";
import { isSameOrigin, json } from "@/lib/auth/request";
import { getSessionUser, toSessionUser } from "@/lib/auth/session";
import { db } from "@/lib/db";

/** Actualiza los datos personales de la cuenta de la sesión (nombre, apellidos y teléfono). El correo y el rol no se tocan aquí. */
export async function PATCH(request: Request) {
  if (!isSameOrigin(request)) return json({ error: "forbidden" }, { status: 403 });
  const current = await getSessionUser();
  if (!current) return json({ error: "unauthorized" }, { status: 401 });

  const parsed = PersonSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid_data", message: "Revisa los datos del formulario." }, { status: 400 });

  const user = await db.user.update({ where: { id: current.id }, data: parsed.data });
  return json({ user: toSessionUser(user) });
}
