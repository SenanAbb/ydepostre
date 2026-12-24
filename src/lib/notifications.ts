import "server-only";

import { db } from "@/lib/db";

export type NotificationKind = "unlock_request" | "purchase" | "payment_failed" | "deletion_request" | "review" | "system" | "unlock_approved" | "unlock_rejected" | "access_granted" | "access_revoked";
export type NotificationSeverity = "info" | "action" | "warning";

export type StaffNotification = {
  id: string;
  kind: string;
  severity: NotificationSeverity;
  title: string;
  body: string | null;
  href: string | null;
  createdAt: Date;
  read: boolean;
};

export const NOTIFICATIONS_PAGE_SIZE = 10;

type ListOpts = { unreadOnly?: boolean; kind?: string; page?: number };

/** Lista paginada de avisos (del equipo o de un usuario) con el estado de lectura de `readerId`, del más reciente al más antiguo. */
async function listNotifications(audience: { audience: "staff" } | { audience: "user"; userId: string }, readerId: string, { unreadOnly, kind, page = 1 }: ListOpts) {
  const where = { ...audience, ...(kind ? { kind } : {}), ...(unreadOnly ? { reads: { none: { userId: readerId } } } : {}) };
  const [rows, total] = await Promise.all([
    db.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (Math.max(1, page) - 1) * NOTIFICATIONS_PAGE_SIZE,
      take: NOTIFICATIONS_PAGE_SIZE,
      include: { reads: { where: { userId: readerId }, select: { userId: true } } },
    }),
    db.notification.count({ where }),
  ]);
  const items = rows.map(({ reads, ...n }): StaffNotification => ({
    id: n.id,
    kind: n.kind,
    severity: (["info", "action", "warning"].includes(n.severity) ? n.severity : "info") as NotificationSeverity,
    title: n.title,
    body: n.body,
    href: n.href,
    createdAt: n.createdAt,
    read: reads.length > 0,
  }));
  return { items, total, pageSize: NOTIFICATIONS_PAGE_SIZE };
}

/** Avisos del equipo, paginados, con su estado de lectura para este admin. */
export const listStaffNotifications = (adminId: string, opts: ListOpts) => listNotifications({ audience: "staff" }, adminId, opts);

/** Sin leer por tipo de aviso (para el contador de cada filtro). */
export async function unreadStaffByKind(adminId: string): Promise<Record<string, number>> {
  const rows = await db.notification.groupBy({ by: ["kind"], where: { audience: "staff", reads: { none: { userId: adminId } } }, _count: { _all: true } });
  return Object.fromEntries(rows.map((r) => [r.kind, r._count._all]));
}

/**
 * Lo que pide atención al equipo (indicador de la navegación): avisos sin leer y, aparte, lo que sigue pendiente de resolver
 * (desbloqueos y eliminaciones) AUNQUE su aviso ya se haya leído. Los avisos de esos dos tipos no se cuentan dos veces.
 */
export async function countStaffAttention(adminId: string): Promise<number> {
  const [otherUnread, unlocks, deletions] = await Promise.all([
    db.notification.count({ where: { audience: "staff", kind: { notIn: ["unlock_request", "deletion_request"] }, reads: { none: { userId: adminId } } } }),
    db.payment.count({ where: { kind: "unlock", status: "pending" } }),
    db.accountDeletionRequest.count({ where: { status: "pending" } }),
  ]);
  return otherUnread + unlocks + deletions;
}

export const countUnreadStaff = (adminId: string) => db.notification.count({ where: { audience: "staff", reads: { none: { userId: adminId } } } });

/** Marca como leído un aviso concreto (`id`) o todos los pendientes. Idempotente. */
export async function markStaffRead(adminId: string, id: string | null) {
  const pending = await db.notification.findMany({
    where: { audience: "staff", reads: { none: { userId: adminId } }, ...(id ? { id } : {}) },
    select: { id: true },
  });
  if (!pending.length) return;
  await db.notificationRead.createMany({ data: pending.map((n) => ({ notificationId: n.id, userId: adminId })), skipDuplicates: true });
}


/** Avisos propios de un usuario (audience 'user'), paginados. */
export const listUserNotifications = (userId: string, opts: ListOpts) => listNotifications({ audience: "user", userId }, userId, opts);

export const countUnreadUser = (userId: string) => db.notification.count({ where: { audience: "user", userId, reads: { none: { userId } } } });

/** Marca como leído un aviso del usuario (`id`) o todos. Solo toca los suyos. */
export async function markUserRead(userId: string, id: string | null) {
  const pending = await db.notification.findMany({
    where: { audience: "user", userId, reads: { none: { userId } }, ...(id ? { id } : {}) },
    select: { id: true },
  });
  if (!pending.length) return;
  await db.notificationRead.createMany({ data: pending.map((n) => ({ notificationId: n.id, userId })), skipDuplicates: true });
}

/** Crea un aviso para un usuario concreto (acepta la transacción en curso). */
export const notifyUser = (tx: Pick<typeof db, "notification">, userId: string, n: { kind: NotificationKind; severity?: NotificationSeverity; title: string; body?: string; href?: string }) =>
  tx.notification.create({ data: { audience: "user", userId, kind: n.kind, severity: n.severity ?? "info", title: n.title, body: n.body ?? null, href: n.href ?? null } });
