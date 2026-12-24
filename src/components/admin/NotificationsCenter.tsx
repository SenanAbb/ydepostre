"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { NAV_ICONS } from "@/components/layout/navigation";
import { Button } from "@/components/ui/Button";
import { BellIcon } from "@/components/ui/Icons";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { sendJson } from "@/lib/api-client";
import { cn } from "@/lib/cn";
import { kindMeta, NOTIFICATION_KINDS, timeAgo } from "@/lib/notification-kinds";

import { announceNotificationsChange } from "./admin-events";
import { useApiResource } from "./useApiResource";
import { AdminPageHeader, Pill } from "./ui";

type Item = { id: string; kind: string; severity: "info" | "action" | "warning"; title: string; body: string | null; href: string | null; createdAt: string; read: boolean };

const chip = "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold transition-colors";

/** Centro de notificaciones del equipo: todos los avisos (desbloqueos, compras, eliminaciones, sistema…) en un único sitio. */
export function NotificationsCenter() {
  const { data, error, reload } = useApiResource<{ items: Item[]; unread: number }>("/api/admin/notifications");
  const [kind, setKind] = useState<string>("all");
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [busy, setBusy] = useState(false);

  const items = data?.items;
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const n of items ?? []) if (!n.read) c[n.kind] = (c[n.kind] ?? 0) + 1;
    return c;
  }, [items]);
  const visible = (items ?? []).filter((n) => (kind === "all" || n.kind === kind) && (!onlyUnread || !n.read));

  async function mark(body: { id: string } | { all: true }) {
    setBusy(true);
    await sendJson("/api/admin/notifications/read", body);
    await reload();
    setBusy(false);
    announceNotificationsChange();
  }

  return (
    <section aria-labelledby="notif-title">
      <AdminPageHeader id="notif-title" title="Centro de notificaciones" description="Todo lo que necesita el equipo, en un solo sitio: solicitudes de desbloqueo, compras, eliminaciones de cuenta y avisos del sistema.">
        <Button variant="ghost" disabled={busy || !data?.unread} onClick={() => void mark({ all: true })}>
          Marcar todo como leído
        </Button>
      </AdminPageHeader>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar avisos">
        <button type="button" aria-pressed={kind === "all"} onClick={() => setKind("all")} className={cn(chip, kind === "all" ? "border-cobalt bg-cobalt text-crema-50" : "border-ink/20 text-ink-soft")}>
          Todos
        </button>
        {Object.entries(NOTIFICATION_KINDS).map(([key, meta]) => (
          <button key={key} type="button" aria-pressed={kind === key} onClick={() => setKind(key)} className={cn(chip, kind === key ? "border-cobalt bg-cobalt text-crema-50" : "border-ink/20 text-ink-soft [@media(hover:hover)]:hover:border-cobalt")}>
            {meta.label}
            {counts[key] ? <span className="tnum grid min-w-5 place-items-center rounded-full bg-magenta px-1.5 text-[0.72rem] leading-5 text-white">{counts[key]}</span> : null}
          </button>
        ))}
        <label className="ml-auto inline-flex min-h-9 cursor-pointer items-center gap-2 text-sm font-semibold text-ink-soft">
          <input type="checkbox" checked={onlyUnread} onChange={(e) => setOnlyUnread(e.target.checked)} className="size-4 accent-[var(--color-cobalt)]" />
          Solo sin leer
        </label>
      </div>

      <div className="mt-4" aria-live="polite">
        {error ? (
          <p role="alert" className="panel px-5 py-8 text-center text-magenta">No se han podido cargar los avisos.</p>
        ) : !data ? (
          <ListSkeleton rows={5} label="Cargando avisos…" />
        ) : visible.length === 0 ? (
          <div className="panel grid place-items-center gap-2 px-5 py-14 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-gold-300/50 text-cobalt-900"><BellIcon className="size-6" /></span>
            <p className="font-bold text-cobalt">{data.items.length ? "No hay avisos con estos filtros" : "No hay avisos"}</p>
            <p className="text-sm text-ink-soft">Cuando pase algo que requiera al equipo, aparecerá aquí.</p>
          </div>
        ) : (
          <ul className="panel divide-y divide-ink/10 overflow-hidden">
            {visible.map((n) => {
              const meta = kindMeta(n.kind);
              const Icon = NAV_ICONS[meta.icon];
              return (
                <li key={n.id} className={cn("flex gap-4 p-4 sm:p-5", !n.read && "bg-gold-300/12")}>
                  <span aria-hidden="true" className={cn("grid size-11 shrink-0 place-items-center rounded-full", meta.tone)}>
                    <Icon className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <p className={cn("min-w-0 text-[1.02rem] text-cobalt", n.read ? "font-semibold" : "font-bold")}>
                        {!n.read ? <span className="mr-2 inline-block size-2.5 rounded-full bg-magenta align-middle"><span className="sr-only">Sin leer</span></span> : null}
                        {n.title}
                      </p>
                      {n.severity === "warning" ? <Pill tone="bg-magenta/12 text-magenta">Urgente</Pill> : n.severity === "action" ? <Pill tone="bg-gold-300/50 text-cobalt-900">Requiere acción</Pill> : null}
                    </div>
                    {n.body ? <p className="mt-1 max-w-[70ch] text-[0.95rem] text-ink-soft">{n.body}</p> : null}
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                      <time dateTime={n.createdAt} className="text-sm text-ink-soft">{timeAgo(n.createdAt)} · {meta.label}</time>
                      {n.href ? (
                        <Link href={n.href} onClick={() => !n.read && void mark({ id: n.id })} className="inline-flex min-h-9 items-center text-sm font-bold text-cobalt underline-offset-4 hover:underline">
                          Abrir
                        </Link>
                      ) : null}
                      {!n.read ? (
                        <button type="button" disabled={busy} onClick={() => void mark({ id: n.id })} className="inline-flex min-h-9 items-center text-sm font-semibold text-ink-soft underline-offset-4 hover:text-cobalt hover:underline">
                          Marcar como leído
                        </button>
                      ) : null}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
