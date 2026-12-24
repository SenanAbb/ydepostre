"use client";

import Link from "next/link";

import { NAV_ICONS } from "@/components/layout/navigation";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { kindMeta, timeAgo } from "@/lib/notification-kinds";

import { useAdminRecetarios } from "./recetarios/useAdminRecetarios";
import { useAdminUsers } from "./useAdminUsers";
import { useApiResource } from "./useApiResource";
import { useDeletionRequests } from "./useDeletionRequests";
import { AdminPageHeader, Stat } from "./ui";

type Item = { id: string; kind: string; title: string; body: string | null; href: string | null; createdAt: string; read: boolean };

const ALL_USERS = { q: "", role: "", status: "all", page: 1 };

/** Resumen del panel: cifras clave y los avisos que esperan al equipo. */
export function AdminOverview() {
  const notifications = useApiResource<{ items: Item[]; unread: number }>("/api/admin/notifications?filter=unread");
  const { requests } = useDeletionRequests();
  const { data: recetarios } = useAdminRecetarios();
  const { data: users } = useAdminUsers(ALL_USERS);

  const pending = requests?.filter((r) => r.status === "pending") ?? [];
  const urgent = pending.filter((r) => (r.daysLeft ?? 99) <= 7).length;
  const published = recetarios?.filter((r) => r.status === "published").length;
  const feed = notifications.data;
  const unread = feed?.unread ?? 0;

  return (
    <section aria-labelledby="overview-title">
      <AdminPageHeader id="overview-title" title="Resumen" description="Lo que necesita atención ahora y las cifras de la tienda." />

      {!feed || !requests || !recetarios || !users ? (
        <LoadingRegion label="Cargando el resumen…" className="grid gap-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-[8.25rem] rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-72 rounded-2xl" />
        </LoadingRegion>
      ) : (
        <div className="grid gap-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Avisos sin leer" value={unread} tone={unread ? "alert" : "default"} hint={unread ? "En el centro de notificaciones" : "Todo al día"} />
            <Stat label="Eliminaciones pendientes" value={pending.length} tone={urgent ? "alert" : "default"} hint={urgent ? `${urgent} con menos de 7 días` : "Plazo legal: 30 días"} />
            <Stat label="Recetarios publicados" value={published} hint={`${recetarios.length} en total`} />
            <Stat label="Cuentas" value={users.total} hint="Usuarios registrados" />
          </div>

          <div className="panel overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-ink/10 px-5 py-4">
              <h3 className="font-bold text-cobalt">Requiere tu atención</h3>
              <Link href="/admin/notificaciones" className="inline-flex min-h-9 items-center text-sm font-bold text-cobalt underline-offset-4 hover:underline">
                Ver todas
              </Link>
            </div>
            {feed.items.length === 0 ? (
              <p className="px-5 py-10 text-center text-ink-soft">No hay nada pendiente. ¡Todo al día!</p>
            ) : (
              <ul className="divide-y divide-ink/10">
                {feed.items.slice(0, 6).map((n) => {
                  const meta = kindMeta(n.kind);
                  const Icon = NAV_ICONS[meta.icon];
                  return (
                    <li key={n.id}>
                      <Link href={n.href ?? "/admin/notificaciones"} className="flex items-center gap-4 px-5 py-3.5 [@media(hover:hover)]:hover:bg-ink/5">
                        <span aria-hidden="true" className={cn("grid size-10 shrink-0 place-items-center rounded-full", meta.tone)}>
                          <Icon className="size-[1.15rem]" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-semibold text-cobalt">{n.title}</span>
                          {n.body ? <span className="block truncate text-sm text-ink-soft">{n.body}</span> : null}
                        </span>
                        <time dateTime={n.createdAt} className="hidden shrink-0 text-sm text-ink-soft sm:block">
                          {timeAgo(n.createdAt)}
                        </time>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
