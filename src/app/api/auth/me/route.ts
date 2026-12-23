import { json } from "@/lib/auth/request";
import { getSessionUser } from "@/lib/auth/session";
import type { SessionUser } from "@/lib/auth/types";

/** Quién soy: el usuario de la sesión actual o null. Lo consulta el front al cargar. */
export async function GET() {
  const user = await getSessionUser();
  const body: { user: SessionUser | null } = { user };
  return json(body);
}
