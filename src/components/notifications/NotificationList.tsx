"use client";

import { useState } from "react";

import { announceLibraryChange } from "@/components/account/useLibrary";
import { announceUserNotificationsChange } from "@/components/account/useUserUnread";
import { announceNotificationsChange } from "@/components/admin/admin-events";
import { useApiResource } from "@/components/admin/useApiResource";
import { Button } from "@/components/ui/Button";
import { FilterPanel } from "@/components/ui/FilterPanel";
import { BellIcon } from "@/components/ui/Icons";
import { Pager } from "@/components/ui/Pager";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { sendJson } from "@/lib/api-client";
import { NOTIFICATION_KINDS } from "@/lib/notification-kinds";

import { NotificationItem, type NotificationDto } from "./NotificationItem";

type Data = { items: NotificationDto[]; total: number; pageSize: number; unread: number; counts?: Record<string, number> };
export type Audience = "user" | "staff";

const BASE: Record<Audience, string> = { user: "/api/account/notifications", staff: "/api/admin/notifications" };
const select = "min-h-12 w-full rounded-full border-2 border-ink/20 bg-field px-5 text-ink";
const label = "text-sm font-semibold text-cobalt";

/**
 * Lista de avisos de UNA audiencia (los propios o los del equipo), con caja de filtros plegable (estado y, para el equipo, tipo),
 * barra de resumen con «marcar todo como leído» y paginación. Misma lista para las dos; solo cambia el origen y los filtros de tipo.
 */
export function NotificationList({ audience }: { audience: Audience }) {
  const [kind, setKind] = useState("");
  const [status, setStatus] = useState<"all" | "unread">("all");
  const [page, setPage] = useState(1);
  const params = new URLSearchParams({ page: String(page) });
  if (kind) params.set("kind", kind);
  if (status === "unread") params.set("filter", "unread");
  const { data, error, reload } = useApiResource<Data>(`${BASE[audience]}?${params}`);
  const [busy, setBusy] = useState(false);
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const activeFilters = (kind ? 1 : 0) + (status === "unread" ? 1 : 0);

  async function mark(body: { id: string } | { all: true }) {
    setBusy(true);
    await sendJson(`${BASE[audience]}/read`, body);
    await reload();
    setBusy(false);
    if (audience === "staff") announceNotificationsChange();
    else {
      announceUserNotificationsChange();
      announceLibraryChange();
    }
  }
  const change = (apply: () => void) => {
    apply();
    setPage(1);
  };

  return (
    <div>
      <FilterPanel activeCount={activeFilters}>
        <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5">
          <label className={label}>
            <span className="mb-1.5 block px-1">Estado</span>
            <select className={select} value={status} onChange={(e) => change(() => setStatus(e.target.value as "all" | "unread"))}>
              <option value="all">Todos</option>
              <option value="unread">Sin leer</option>
            </select>
          </label>
          {audience === "staff" ? (
            <label className={label}>
              <span className="mb-1.5 block px-1">Tipo de aviso</span>
              <select className={select} value={kind} onChange={(e) => change(() => setKind(e.target.value))}>
                <option value="">Todos los tipos</option>
                {Object.entries(NOTIFICATION_KINDS).map(([key, meta]) => (
                  <option key={key} value={key}>
                    {meta.label}
                    {data?.counts?.[key] ? ` (${data.counts[key]} sin leer)` : ""}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          {activeFilters > 0 ? (
            <div className="sm:col-span-2">
              <Button variant="ghost" onClick={() => change(() => { setKind(""); setStatus("all"); })}>
                Quitar filtros
              </Button>
            </div>
          ) : null}
        </div>
      </FilterPanel>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="tnum text-sm text-ink-soft" aria-live="polite">
          {data ? (
            <>
              <strong className="text-cobalt">{data.total}</strong> aviso{data.total === 1 ? "" : "s"}
              {data.unread > 0 ? <> · <strong className="text-magenta">{data.unread} sin leer</strong></> : null} · página {page} de {pages}
            </>
          ) : (
            "Cargando…"
          )}
        </p>
        <Button variant="ghost" className="min-h-11 px-5 py-2 text-[0.95rem]" disabled={busy || !data?.unread} onClick={() => void mark({ all: true })}>
          Marcar todo como leído
        </Button>
      </div>

      <div aria-live="polite">
        {error ? (
          <p role="alert" className="panel px-5 py-8 text-center text-magenta">No se han podido cargar los avisos.</p>
        ) : !data ? (
          <ListSkeleton rows={4} label="Cargando avisos…" />
        ) : data.items.length === 0 ? (
          <div className="panel grid place-items-center gap-2 px-5 py-12 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-gold-300/50 text-cobalt-900"><BellIcon className="size-6" /></span>
            <p className="font-bold text-cobalt">{activeFilters ? "No hay avisos con estos filtros" : "No hay avisos"}</p>
            <p className="max-w-[40ch] text-sm text-ink-soft">
              {audience === "staff" ? "Cuando pase algo que requiera al equipo, aparecerá aquí." : "Aquí verás si se aprueba o se rechaza un pago y cualquier cambio en el acceso a tus recetarios."}
            </p>
          </div>
        ) : (
          <ul className="panel fade-in divide-y divide-ink/10 overflow-hidden">
            {data.items.map((n) => (
              <NotificationItem key={n.id} n={n} busy={busy} onRead={(id) => void mark({ id })} />
            ))}
          </ul>
        )}
      </div>
      {data ? <Pager page={page} pages={pages} onPage={setPage} /> : null}
    </div>
  );
}
