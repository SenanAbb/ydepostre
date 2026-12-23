import "server-only";

import { z } from "zod";

import { guardAdmin } from "@/lib/auth/guards";
import { json } from "@/lib/auth/request";
import type { SessionUser } from "@/lib/auth/types";
import type { ServiceResult } from "./service";

const notFound = () => json({ error: "not_found", message: "Ese recetario no existe." }, { status: 404 });

/** Comprobaciones comunes de las rutas de administración de un recetario: origen (si cambia datos), admin e id válido. */
export async function adminRecetario(request: Request, params: Promise<{ id: string }>, mutating: boolean): Promise<{ admin: SessionUser; id: string } | { error: Response }> {
  const auth = await guardAdmin(request, { mutating });
  if ("error" in auth) return auth;
  const id = z.uuid().safeParse((await params).id);
  return id.success ? { admin: auth.admin, id: id.data } : { error: notFound() };
}

/** Respuesta HTTP de un resultado del servicio. */
export const serviceResponse = (result: ServiceResult<object>) => {
  if (result.ok) return json(result);
  const { status, ...rest } = result; // `rest` lleva el mensaje y, si el servicio la añade, información extra (p. ej. el cupo)
  return json({ error: "rejected", ...rest, ok: undefined }, { status });
};

export { notFound };
