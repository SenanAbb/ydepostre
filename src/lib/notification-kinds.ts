/** Tipos de aviso del centro de notificaciones: etiqueta, icono (clave de NAV_ICONS) y color. Apto para cliente y servidor. */
export const NOTIFICATION_KINDS = {
  unlock_request: { label: "Desbloqueos", icon: "file", tone: "bg-gold-300 text-cobalt-900" },
  purchase: { label: "Compras", icon: "card", tone: "bg-cobalt/12 text-cobalt" },
  payment_failed: { label: "Pagos fallidos", icon: "alert", tone: "bg-magenta/12 text-magenta" },
  deletion_request: { label: "Eliminaciones", icon: "user", tone: "bg-magenta/12 text-magenta" },
  review: { label: "Reseñas", icon: "book", tone: "bg-cobalt/12 text-cobalt" },
  system: { label: "Sistema", icon: "shield", tone: "bg-ink/10 text-ink-soft" },
} as const;

/** Avisos que recibe el usuario en su propio centro de notificaciones (Mi cuenta → Notificaciones). */
export const USER_NOTIFICATION_KINDS = {
  unlock_approved: { label: "Desbloqueo aprobado", icon: "file", tone: "bg-cobalt/12 text-cobalt" },
  unlock_rejected: { label: "Desbloqueo rechazado", icon: "alert", tone: "bg-magenta/12 text-magenta" },
  access_granted: { label: "Acceso concedido", icon: "book", tone: "bg-cobalt/12 text-cobalt" },
  access_revoked: { label: "Acceso retirado", icon: "lock", tone: "bg-magenta/12 text-magenta" },
} as const;

export type NotificationKindKey = keyof typeof NOTIFICATION_KINDS;

export const kindMeta = (kind: string) =>
  NOTIFICATION_KINDS[kind as NotificationKindKey] ?? USER_NOTIFICATION_KINDS[kind as keyof typeof USER_NOTIFICATION_KINDS] ?? NOTIFICATION_KINDS.system;

/** «hace 12 min», «hace 2 h», «hace 3 d»; pasada una semana, la fecha. */
export function timeAgo(iso: string | Date, now = Date.now()): string {
  const diff = Math.max(0, now - new Date(iso).getTime());
  const min = Math.floor(diff / 60_000);
  if (min < 1) return "ahora mismo";
  if (min < 60) return `hace ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.floor(h / 24);
  if (d < 7) return `hace ${d} d`;
  return new Date(iso).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" });
}
