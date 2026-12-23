import type { Role } from "./types";

/**
 * ÚNICA fuente de las reglas de rol. Jerarquía: user < admin < superadmin.
 *  - user:       compra y lee sus recetarios.
 *  - admin:      gestiona catálogo, pagos, desbloqueos, reseñas y moderación.
 *  - superadmin: todo lo de admin + gestionar a los admins (y crear otros superadmins) y las acciones sensibles que vayan surgiendo.
 * Las comprobaciones se hacen SIEMPRE en servidor; en el cliente solo sirven para mostrar u ocultar botones.
 */
const RANK: Record<Role, number> = { user: 0, admin: 1, superadmin: 2 };

export const ROLE_LABELS: Record<Role, string> = { user: "Usuario", admin: "Administración", superadmin: "Superadmin" };

/** ¿Tiene `role` al menos el nivel `min`? */
export const hasRole = (role: Role, min: Role) => RANK[role] >= RANK[min];

export const isAdmin = (role: Role) => hasRole(role, "admin");
export const isSuperadmin = (role: Role) => role === "superadmin";

/** Roles que `actor` puede asignar: el suyo y los inferiores (un admin: user y admin; un superadmin: todos). */
export const assignableRoles = (actor: Role): Role[] => (Object.keys(RANK) as Role[]).filter((r) => RANK[r] <= RANK[actor]);

/** ¿`actor` tiene autoridad sobre `target`? Nadie actúa sobre sí mismo ni sobre quien tiene un rol superior al suyo. */
const outranks = (actor: { id: string; role: Role }, target: { id: string; role: Role }) => actor.id !== target.id && RANK[target.role] <= RANK[actor.role];

/**
 * ¿Puede `actor` dejar a `target` con el rol `next`? Se puede dar un rol propio o inferior a quien tenga un rol propio o
 * inferior: un admin hace admin o user a otros; un superadmin, lo mismo y también superadmin. Nunca se cambia el
 * rol de uno mismo (no quedarse sin admins por accidente) ni el de alguien por encima.
 */
export function canChangeRole(actor: { id: string; role: Role }, target: { id: string; role: Role }, next: Role): boolean {
  return outranks(actor, target) && next !== target.role && RANK[next] <= RANK[actor.role];
}

/** ¿Puede `actor` BLOQUEAR a `target`? Solo a quien tenga un rol estrictamente inferior: un admin no bloquea a otro admin. */
export const canBlock = (actor: { id: string; role: Role }, target: { id: string; role: Role }) => outranks(actor, target) && RANK[target.role] < RANK[actor.role];

/**
 * ¿Puede `actor` DESBLOQUEAR a `target`? A quien tenga un rol inferior o igual (nunca a sí mismo): devolver el acceso no hace
 * daño, y así un admin recupera a otro admin sin tener que degradarlo a usuario, desbloquearlo y volver a ascenderlo.
 */
export const canUnblock = (actor: { id: string; role: Role }, target: { id: string; role: Role }) => outranks(actor, target);

/** ¿Puede `actor` cambiar el estado de bloqueo de `target` al valor `blocked`? */
export const canSetBlocked = (actor: { id: string; role: Role }, target: { id: string; role: Role }, blocked: boolean) => (blocked ? canBlock(actor, target) : canUnblock(actor, target));
