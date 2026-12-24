import "server-only";

import { isAdmin } from "@/lib/auth/roles";
import type { SessionUser } from "@/lib/auth/types";
import { db } from "@/lib/db";

/**
 * ¿Puede este usuario descargar el PDF de este recetario? ÚNICO punto donde se decide el acceso. El equipo
 * (admin/superadmin) siempre puede, para probar y dar soporte; el resto, solo con una fila en `recetario_access`
 * NO revocada (compra confirmada o desbloqueo manual). El acceso es del recetario, no de una versión, y archivar no lo quita.
 */
export async function hasRecetarioAccess(user: SessionUser, recetarioId: string): Promise<boolean> {
  if (isAdmin(user.role)) return true;
  return (await db.recetarioAccess.count({ where: { userId: user.id, recetarioId, revokedAt: null } })) > 0;
}
