import Link from "next/link";

import { NAV_ICONS } from "@/components/layout/navigation";
import { cn } from "@/lib/cn";
import { kindMeta, timeAgo } from "@/lib/notification-kinds";

export type NotificationDto = { id: string; kind: string; severity: "info" | "action" | "warning"; title: string; body: string | null; href: string | null; createdAt: string; read: boolean };

const action = "inline-flex min-h-10 items-center justify-center rounded-full px-4 text-sm font-semibold transition-colors";

/**
 * Un aviso. Versión completa (página): icono, texto y las acciones a la derecha (en móvil, en una fila bajo el texto).
 * Versión `compact` (campana): una fila que es un enlace entero; al pulsarla se marca como leída.
 */
export function NotificationItem({ n, compact = false, busy = false, onRead }: { n: NotificationDto; compact?: boolean; busy?: boolean; onRead: (id: string) => void }) {
  const meta = kindMeta(n.kind);
  const Icon = NAV_ICONS[meta.icon];
  const icon = (
    <span aria-hidden="true" className={cn("grid shrink-0 place-items-center rounded-full", compact ? "size-9" : "size-11", meta.tone)}>
      <Icon className="size-5" />
    </span>
  );
  const unreadDot = !n.read ? (
    <span className="mr-2 inline-block size-2.5 rounded-full bg-magenta align-middle">
      <span className="sr-only">Sin leer</span>
    </span>
  ) : null;

  if (compact) {
    const inner = (
      <>
        {icon}
        <span className="min-w-0">
          <span className={cn("block text-[0.95rem] leading-snug text-cobalt", n.read ? "font-semibold" : "font-bold")}>
            {unreadDot}
            {n.title}
          </span>
          <time dateTime={n.createdAt} className="mt-0.5 block text-xs text-ink-soft">{timeAgo(n.createdAt)}</time>
        </span>
      </>
    );
    const cls = cn("flex min-h-14 w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left [@media(hover:hover)]:hover:bg-cobalt/8", !n.read && "bg-gold-300/15");
    return n.href ? (
      <Link href={n.href} onClick={() => !n.read && onRead(n.id)} className={cls}>{inner}</Link>
    ) : (
      <button type="button" onClick={() => !n.read && onRead(n.id)} className={cls}>{inner}</button>
    );
  }

  return (
    <li className={cn("grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-3 p-4 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:p-5", !n.read && "bg-gold-300/12")}>
      {icon}
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className={cn("min-w-0 text-[1.02rem] text-cobalt", n.read ? "font-semibold" : "font-bold")}>
            {unreadDot}
            {n.title}
          </p>
          {n.severity === "warning" ? (
            <span className="rounded-full bg-magenta/12 px-2.5 py-0.5 text-[0.78rem] font-semibold text-magenta">Urgente</span>
          ) : n.severity === "action" ? (
            <span className="rounded-full bg-gold-300/50 px-2.5 py-0.5 text-[0.78rem] font-semibold text-cobalt-900">Requiere acción</span>
          ) : null}
        </div>
        {n.body ? <p className="mt-1 max-w-[70ch] text-[0.95rem] text-ink-soft">{n.body}</p> : null}
        <time dateTime={n.createdAt} className="mt-2 block text-sm text-ink-soft">{timeAgo(n.createdAt)} · {meta.label}</time>
      </div>
      <div className="col-span-full flex flex-wrap items-center justify-end gap-2 sm:col-span-1 sm:flex-col sm:items-end sm:justify-center">
        {n.href ? (
          <Link href={n.href} onClick={() => !n.read && onRead(n.id)} className={cn(action, "border-2 border-cobalt text-cobalt [@media(hover:hover)]:hover:bg-cobalt/8")}>
            Abrir
          </Link>
        ) : null}
        {!n.read ? (
          <button type="button" disabled={busy} onClick={() => onRead(n.id)} className={cn(action, "text-ink-soft [@media(hover:hover)]:hover:text-cobalt [@media(hover:hover)]:hover:underline")}>
            Marcar como leído
          </button>
        ) : null}
      </div>
    </li>
  );
}
