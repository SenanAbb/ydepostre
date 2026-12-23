import type { Role } from "./types";

/**
 * ÚNICA fuente de las reglas de rol. Jerarquía: user < admin < superadmin.
 *  - user:       compra y lee sus recetarios.
 *  - admin:      gestiona catálogo, pagos, desbloqueos, reseñas y moderación.
 *  - superadmin: todo lo de admin + gestionar a los admins y las acciones sensibles que vayan surgiendo.
 * Las comprobaciones se hacen SIEMPRE en servidor; en el cliente solo sirven para mostrar u ocultar botones.
 */
const RANK: Record<Role, number> = { user: 0, admin: 1, superadmin: 2 };

/** ¿Tiene `role` al menos el nivel `min`? */
export const hasRole = (role: Role, min: Role) => RANK[role] >= RANK[min];

export const isAdmin = (role: Role) => hasRole(role, "admin");
export const isSuperadmin = (role: Role) => role === "superadmin";

/**
 * ¿Puede `actor` dejar a `target` con el rol `next`? Reglas:
 *  - Solo un superadmin cambia roles (crear/quitar admins).
 *  - Nadie puede crear superadmins desde la app (se hace a mano en la BD): evita escaladas de privilegios.
 *  - Un superadmin no puede cambiar su propio rol (no perder el último superadmin por accidente).
 */
export function canChangeRole(actor: { id: string; role: Role }, target: { id: string; role: Role }, next: Role): boolean {
  if (!isSuperadmin(actor.role)) return false;
  if (next === "superadmin" || target.role === "superadmin") return false;
  if (actor.id === target.id) return false;
  return true;
}
