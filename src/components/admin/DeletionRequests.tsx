"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { TextField } from "@/components/ui/Field";
import { Pager } from "@/components/ui/Pager";
import { cn } from "@/lib/cn";

import { AdminPageHeader, FilterPanel, Pill } from "./ui";
import { DeletionResolveModal, type ResolveTarget } from "./DeletionResolveModal";
import { useDeletionRequests, type DeletionRequest } from "./useDeletionRequests";

const STATUS = {
  pending: { label: "Pendiente", tone: "bg-gold-300/40 text-cobalt-900" },
  completed: { label: "Eliminada", tone: "bg-cobalt/10 text-cobalt" },
  rejected: { label: "Rechazada", tone: "bg-magenta/10 text-magenta" },
  cancelled: { label: "Cancelada por el usuario", tone: "bg-ink/10 text-ink-soft" },
} as const;

const fmt = (iso: string) => new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" });
const who = (r: DeletionRequest) => (r.user ? `${r.user.name} ${r.user.lastName1} ${r.user.lastName2}`.trim() : "Cuenta anonimizada");
const select = "min-h-12 w-full rounded-full border-2 border-ink/20 bg-field px-5 text-ink";
const EMPTY = { q: "", status: "pending" };

/** Solicitudes de eliminación (RGPD art. 17): filtrar, revisar, anonimizar la cuenta o rechazar con motivo. Por defecto salen las pendientes. */
export function DeletionRequests() {
  const [draft, setDraft] = useState(EMPTY);
  const [filters, setFilters] = useState(EMPTY);
  const [page, setPage] = useState(1);
  const { requests, total, pageSize, summary, error, reload } = useDeletionRequests({ ...filters, page });
  const [target, setTarget] = useState<ResolveTarget | null>(null);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const active = (filters.q ? 1 : 0) + (filters.status !== "pending" ? 1 : 0);
  const open = (r: DeletionRequest, action: ResolveTarget["action"]) => setTarget({ requestId: r.id, who: who(r), action });

  function apply(e: FormEvent) {
    e.preventDefault();
    setFilters({ ...draft, q: draft.q.trim() });
    setPage(1);
  }
  function clear() {
    setDraft(EMPTY);
    setFilters(EMPTY);
    setPage(1);
  }

  const columns: Column<DeletionRequest>[] = [
    {
      key: "user",
      header: "Usuario",
      primary: true,
      cell: (r) => (
        <>
          <p className="font-bold text-cobalt">{who(r)}</p>
          {r.user?.email ? <p className="break-all text-sm text-ink-soft">{r.user.email}</p> : null}
        </>
      ),
    },
    { key: "status", header: "Estado", cell: (r) => <Pill tone={STATUS[r.status].tone}>{STATUS[r.status].label}</Pill> },
    { key: "requested", header: "Solicitada", cellClassName: "tnum text-sm text-ink-soft", cell: (r) => fmt(r.requestedAt) },
    {
      key: "deadline",
      header: "Plazo / resolución",
      cellClassName: "text-sm",
      cell: (r) =>
        r.status === "pending" ? (
          <span className={cn("rounded-full px-3 py-1 font-semibold", (r.daysLeft ?? 99) <= 7 ? "bg-magenta/10 text-magenta" : STATUS.pending.tone)}>
            {r.daysLeft !== null && r.daysLeft < 0 ? `Vencido hace ${-r.daysLeft} d` : `Quedan ${r.daysLeft} d`}
          </span>
        ) : (
          <span className="text-ink-soft">
            {r.resolvedAt ? `${fmt(r.resolvedAt)}${r.resolvedBy ? ` · ${r.resolvedBy}` : ""}` : "—"}
            {r.note ? <span className="mt-1 block">Motivo: {r.note}</span> : null}
          </span>
        ),
    },
    {
      key: "actions",
      header: "Acciones",
      actions: true,
      srHeader: true,
      cell: (r) =>
        r.status === "pending" ? (
          <>
            <Button variant="sell" onClick={() => open(r, "complete")}>Eliminar datos</Button>
            <Button variant="ghost" onClick={() => open(r, "reject")}>Rechazar</Button>
          </>
        ) : null,
    },
  ];

  return (
    <section aria-labelledby="deletion-title">
      <AdminPageHeader
        id="deletion-title"
        title={
          <>
            Solicitudes de eliminación
            {summary?.pending ? <span className="tnum inline-grid min-w-7 place-items-center rounded-full bg-magenta px-2 text-sm leading-7 text-white">{summary.pending}</span> : null}
          </>
        }
        description={
          <>
            Hay <strong>30 días</strong> para resolverlas (RGPD). Al eliminar se borran los datos personales y se conservan, anónimos, los pedidos y pagos.
          </>
        }
      />

      <FilterPanel activeCount={active}>
        <form onSubmit={apply} role="search" className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto_auto] lg:items-end">
          <TextField label="Usuario" name="q" type="search" placeholder="Nombre, apellidos o correo" maxLength={80} value={draft.q} onChange={(e) => setDraft({ ...draft, q: e.target.value })} />
          <label className="text-sm font-semibold text-cobalt">
            <span className="mb-1.5 block px-1">Estado</span>
            <select className={select} value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })}>
              <option value="pending">Pendientes</option>
              <option value="">Todas</option>
              <option value="completed">Eliminadas</option>
              <option value="rejected">Rechazadas</option>
              <option value="cancelled">Canceladas por el usuario</option>
            </select>
          </label>
          <Button type="submit" variant="primary">Buscar</Button>
          <Button variant="ghost" onClick={clear} disabled={!active && !draft.q}>Quitar filtros</Button>
        </form>
      </FilterPanel>

      {requests ? (
        <p className="tnum mb-3 text-sm text-ink-soft">
          {total} solicitud{total === 1 ? "" : "es"}
          {active ? " con estos filtros" : ""} · página {page} de {pages}
        </p>
      ) : null}
      <div aria-live="polite">
        <DataTable
          caption="Solicitudes de eliminación"
          breakpoint="lg"
          columns={columns}
          rows={requests}
          getKey={(r) => r.id}
          loading={!requests && !error}
          loadingLabel="Cargando solicitudes…"
          error={error ? "No hemos podido cargar las solicitudes." : null}
          empty={filters.status === "pending" && !filters.q ? "No hay solicitudes pendientes. ¡Todo al día!" : "No hay solicitudes con estos filtros."}
        />
        {requests ? <Pager page={page} pages={pages} onPage={setPage} /> : null}
      </div>

      <DeletionResolveModal
        target={target}
        onClose={() => setTarget(null)}
        onDone={() => {
          setTarget(null);
          void reload();
        }}
      />
    </section>
  );
}
