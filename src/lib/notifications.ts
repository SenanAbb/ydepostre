import "server-only";

import { db } from "@/lib/db";

export type NotificationKind = "unlock_request" | "purchase" | "payment_failed" | "deletion_request" | "review" | "system";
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

const PAGE_SIZE = 50;

/** Avisos del equipo, del más reciente al más antiguo, con su estado de lectura para este admin. */
export async function listStaffNotifications(adminId: string, { unreadOnly }: { unreadOnly: boolean }): Promise<StaffNotification[]> {
  const rows = await db.notification.findMany({
    where: { audience: "staff", ...(unreadOnly ? { reads: { none: { userId: adminId } } } : {}) },
    orderBy: { createdAt: "desc" },
    take: PAGE_SIZE,
    include: { reads: { where: { userId: adminId }, select: { userId: true } } },
  });
  return rows.map(({ reads, ...n }) => ({
    id: n.id,
    kind: n.kind,
    severity: (["info", "action", "warning"].includes(n.severity) ? n.severity : "info") as NotificationSeverity,
    title: n.title,
    body: n.body,
    href: n.href,
    createdAt: n.createdAt,
    read: reads.length > 0,
  }));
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
