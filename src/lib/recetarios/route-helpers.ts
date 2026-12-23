import "server-only";

import { z } from "zod";

import { requireAdmin } from "@/lib/auth/guards";
import { isSameOrigin, json } from "@/lib/auth/request";
import type { SessionUser } from "@/lib/auth/types";
import type { ServiceResult } from "./service";

const notFound = () => json({ error: "not_found", message: "Ese recetario no existe." }, { status: 404 });

/** Comprobaciones comunes de las rutas de administración de un recetario: origen (si cambia datos), admin e id válido. */
export async function adminRecetario(request: Request, params: Promise<{ id: string }>, mutating: boolean): Promise<{ admin: SessionUser; id: string } | { error: Response }> {
  if (mutating && !isSameOrigin(request)) return { error: json({ error: "forbidden" }, { status: 403 }) };
  const auth = await requireAdmin();
  if ("error" in auth) return auth;
  const id = z.uuid().safeParse((await params).id);
  return id.success ? { admin: auth.admin, id: id.data } : { error: notFound() };
}

/** Respuesta HTTP de un resultado del servicio. */
export const serviceResponse = (result: ServiceResult<object>) =>
  result.ok ? json(result) : json({ error: "rejected", message: result.message }, { status: result.status });

export { notFound };
