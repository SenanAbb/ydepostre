"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

import { announceLibraryChange } from "@/components/account/useLibrary";
import { announceUserNotificationsChange } from "@/components/account/useUserUnread";
import { announceNotificationsChange } from "@/components/admin/admin-events";
import { useSession } from "@/components/auth/SessionProvider";
import { BellIcon } from "@/components/ui/Icons";
import { getJson, sendJson } from "@/lib/api-client";
import { isAdmin } from "@/lib/auth/roles";
import { cn } from "@/lib/cn";

import { NotificationItem, type NotificationDto } from "./NotificationItem";
import { useNotificationCounts } from "./useNotificationCounts";

const PREVIEW = 4;
type Group = { key: "user" | "staff"; title: string; items: NotificationDto[] };

/**
 * Campana junto al avatar: contador de lo pendiente y, al pulsarla, acceso rápido a los últimos avisos (los propios y, para el equipo,
 * los del equipo) con enlace a la página completa. En móvil el panel ocupa el ancho de la pantalla bajo la cabecera.
 */
export function NotificationBell({ className }: { className?: string }) {
  const { user } = useSession();
  const staff = !!user && isAdmin(user.role);
  const { total } = useNotificationCounts();
  const [open, setOpen] = useState(false);
  const [groups, setGroups] = useState<Group[] | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    let alive = true;
    const load = async () => {
      const [mine, team] = await Promise.all([getJson<{ items: NotificationDto[] }>("/api/account/notifications?page=1"), staff ? getJson<{ items: NotificationDto[] }>("/api/admin/notifications?page=1") : null]);
      if (!alive) return;
      setGroups([
        { key: "user", title: staff ? "Para mí" : "Mis avisos", items: (mine.ok ? mine.data.items ?? [] : []).slice(0, PREVIEW) },
        ...(team ? [{ key: "staff" as const, title: "Equipo", items: (team.ok ? team.data.items ?? [] : []).slice(0, PREVIEW) }] : []),
      ]);
    };
    void load();
    const onPointer = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      alive = false;
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, staff]);

  if (!user) return null;

  async function read(audience: "user" | "staff", id: string) {
    setOpen(false);
    await sendJson(audience === "staff" ? "/api/admin/notifications/read" : "/api/account/notifications/read", { id });
    if (audience === "staff") announceNotificationsChange();
    else {
      announceUserNotificationsChange();
      announceLibraryChange();
    }
  }
  const empty = groups?.every((g) => g.items.length === 0);

  return (
    <div ref={root} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="true"
        aria-label={total > 0 ? `Notificaciones: ${total} pendientes` : "Notificaciones"}
        className="relative grid size-11 place-items-center rounded-full text-cobalt transition-colors [@media(hover:hover)]:hover:bg-cobalt/8"
      >
        <BellIcon className="size-6" />
        {total > 0 ? (
          <span aria-hidden="true" className="tnum absolute right-0.5 top-0.5 grid min-w-5 place-items-center rounded-full bg-magenta px-1 text-[0.68rem] font-bold leading-5 text-white ring-2 ring-crema">
            {total > 99 ? "99+" : total}
          </span>
        ) : null}
      </button>

      {open ? (
        <div id={panelId} className="enter fixed inset-x-3 top-[calc(var(--header-h)+0.5rem)] z-50 rounded-2xl border border-ink/10 bg-crema-50 p-2 shadow-lift sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[24rem]">
          <div className="max-h-[min(30rem,70vh)] overflow-y-auto">
            {!groups ? (
              <p role="status" className="px-3 py-6 text-center text-sm text-ink-soft">Cargando…</p>
            ) : empty ? (
              <p className="px-3 py-8 text-center text-sm text-ink-soft">No tienes avisos todavía.</p>
            ) : (
              groups.map((g) => (
                <section key={g.key} aria-label={g.title} className="mb-1 last:mb-0">
                  {staff ? <h2 className="px-3 pb-1 pt-2 text-xs font-bold uppercase tracking-wider text-ink-soft">{g.title}</h2> : null}
                  {g.items.length === 0 ? (
                    <p className="px-3 py-2 text-sm text-ink-soft">Sin avisos.</p>
                  ) : (
                    g.items.map((n) => <NotificationItem key={n.id} n={n} compact onRead={(id) => void read(g.key, id)} />)
                  )}
                </section>
              ))
            )}
          </div>
          <Link
            href={staff && groups?.find((g) => g.key === "staff")?.items.some((n) => !n.read) && !groups?.find((g) => g.key === "user")?.items.some((n) => !n.read) ? "/mi-cuenta/notificaciones?tab=equipo" : "/mi-cuenta/notificaciones"}
            onClick={() => setOpen(false)}
            className="mt-1 flex min-h-11 items-center justify-center rounded-xl border-t border-ink/10 text-sm font-bold text-cobalt [@media(hover:hover)]:hover:bg-cobalt/8"
          >
            Ver todas las notificaciones
          </Link>
        </div>
      ) : null}
    </div>
  );
}
