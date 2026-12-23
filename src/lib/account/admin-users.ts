import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { isSuperadmin } from "@/lib/auth/roles";
import { db } from "@/lib/db";
import type { Role } from "@/lib/auth/types";

export const USER_STATUSES = ["all", "unverified", "suspended", "blocked", "pending_deletion", "deleted"] as const;
export type UserStatus = (typeof USER_STATUSES)[number];
export const PAGE_SIZE = 20;

/** Cada estado del filtro es una condición sobre `users`. Por defecto no salen las cuentas ya anonimizadas. */
const STATUS_WHERE: Record<UserStatus, Prisma.UserWhereInput> = {
  all: { anonymizedAt: null },
  unverified: { anonymizedAt: null, emailVerifiedAt: null },
  suspended: { anonymizedAt: null, deactivatedAt: { not: null } },
  blocked: { anonymizedAt: null, disabledAt: { not: null } },
  pending_deletion: { anonymizedAt: null, deletionRequestedAt: { not: null } },
  deleted: { anonymizedAt: { not: null } },
};

/**
 * Condición de la lista de cuentas. Los superadmin solo los ve otro superadmin: para un admin no existen (ni en la
 * lista ni en las búsquedas, aunque filtre por ese rol).
 */
export function usersWhere(actor: Role, q: string, role: string | null, status: UserStatus): Prisma.UserWhereInput {
  const terms = q.split(/\s+/).filter(Boolean).slice(0, 4);
  const and: Prisma.UserWhereInput[] = [
    ...(isSuperadmin(actor) ? [] : [{ role: { not: "superadmin" as const } }]),
    ...(role === "user" || role === "admin" || role === "superadmin" ? [{ role: role as Role }] : []),
    // Cada palabra debe aparecer en el nombre, apellidos o correo.
    ...terms.map((t) => ({
      OR: [
        { name: { contains: t, mode: "insensitive" as const } },
        { lastName1: { contains: t, mode: "insensitive" as const } },
        { lastName2: { contains: t, mode: "insensitive" as const } },
        { email: { contains: t, mode: "insensitive" as const } },
      ],
    })),
  ];
  return { ...STATUS_WHERE[status], AND: and };
}

/** Anota en `admin_actions` lo que hizo un admin sobre una cuenta (solo se añade). */
export const logAdminAction = (tx: Pick<typeof db, "adminAction">, adminId: string, targetUserId: string, action: string, detail: Prisma.InputJsonObject = {}) =>
  tx.adminAction.create({ data: { adminId, targetUserId, action, detail } });
