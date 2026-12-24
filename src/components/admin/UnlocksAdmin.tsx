"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { TextField } from "@/components/ui/Field";
import { useNotice } from "@/components/ui/Notice";
import { Pager } from "@/components/ui/Pager";
import { sendJson } from "@/lib/api-client";
import { fmtMoney, MANUAL_METHODS, methodLabel } from "@/lib/currency";
import { paymentStatus } from "@/lib/payment-status";
import type { UnlockRequestRow } from "@/lib/unlocks/service";

import { announceNotificationsChange, announceUnlocksChange } from "./admin-events";
import { ReasonModal } from "./ReasonModal";
import { useAdminRecetarios } from "./recetarios/useAdminRecetarios";
import { useApiResource } from "./useApiResource";
import { AdminPageHeader, FilterPanel, Pill } from "./ui";

type Row = Omit<UnlockRequestRow, "createdAt" | "reviewedAt"> & { createdAt: string; reviewedAt: string | null };
type Data = { items: Row[]; total: number; pageSize: number };

const fmt = (iso: string) => new Date(iso).toLocaleString("es", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const select = "min-h-12 w-full rounded-full border-2 border-ink/20 bg-field px-5 text-ink";
const EMPTY = { status: "pending", q: "", recetario: "", method: "" };

/** Solicitudes de desbloqueo con comprobante: filtros, tabla paginada y, por fila, ver el justificante, aprobar (da el acceso) o rechazar con motivo. */
export function UnlocksAdmin() {
  const { notify } = useNotice();
  const [draft, setDraft] = useState(EMPTY);
  const [filters, setFilters] = useState(EMPTY);
  const [page, setPage] = useState(1);
  const params = new URLSearchParams({ ...filters, page: String(page) });
  const { data, error, reload } = useApiResource<Data>(`/api/admin/unlocks?${params}`);
  const { data: recetarios } = useAdminRecetarios();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<Row | null>(null);
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const active = (filters.status !== "pending" ? 1 : 0) + (filters.q ? 1 : 0) + (filters.recetario ? 1 : 0) + (filters.method ? 1 : 0);
  const set = (k: keyof typeof EMPTY) => (e: { target: { value: string } }) => setDraft({ ...draft, [k]: e.target.value });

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
  const done = async (message: string) => {
    notify({ message });
    announceUnlocksChange();
    announceNotificationsChange();
    await reload();
  };
  async function approve(r: Row) {
    setBusyId(r.id);
    const res = await sendJson(`/api/admin/unlocks/${r.id}`, { action: "approve" });
    setBusyId(null);
    if (!res.ok) return notify({ message: res.data.message ?? "No se ha podido aprobar." });
    await done(`Aprobado: ${r.user?.name ?? "el usuario"} ya tiene «${r.recetario.title}».`);
  }

  const columns: Column<Row>[] = [
    {
      key: "recetario",
      header: "Solicitud",
      primary: true,
      cell: (r) => (
        <>
          <p className="font-bold text-cobalt">{r.recetario.title}</p>
          <p className="text-sm text-ink-soft">{r.user?.name ?? "Usuario eliminado"}</p>
          {r.user?.email ? <p className="break-all text-sm text-ink-soft">{r.user.email}</p> : null}
        </>
      ),
    },
    {
      key: "payment",
      header: "Pagó por",
      cellClassName: "text-sm",
      cell: (r) => (
        <>
          <p className="font-semibold text-ink">{methodLabel(r.method)}</p>
          {r.reference ? <p className="break-all text-ink-soft">Ref. {r.reference}</p> : null}
          {r.note ? <p className="mt-1 whitespace-pre-line break-words text-ink-soft">«{r.note}»</p> : null}
        </>
      ),
    },
    { key: "amount", header: "Importe", cellClassName: "tnum font-bold text-cobalt-900", cell: (r) => fmtMoney(r.amountCents, "USD") },
    { key: "sent", header: "Enviada", cellClassName: "tnum text-sm text-ink-soft", cell: (r) => fmt(r.createdAt) },
    {
      key: "status",
      header: "Estado",
      cell: (r) => {
        const st = paymentStatus(r.status, "unlock");
        return (
          <>
            <Pill tone={st.tone}>{st.label}</Pill>
            {r.reviewedAt ? <p className="mt-1 text-xs text-ink-soft">{fmt(r.reviewedAt)} · {r.reviewer}</p> : null}
            {r.reason ? <p className="mt-1 text-xs text-magenta">Motivo: {r.reason}</p> : null}
          </>
        );
      },
    },
    {
      key: "actions",
      header: "Acciones",
      actions: true,
      srHeader: true,
      cell: (r) => (
        <>
          {r.proofType ? (
            <a href={`/api/payments/${r.id}/proof`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center rounded-full border-2 border-cobalt px-4 text-sm font-semibold text-cobalt [@media(hover:hover)]:hover:bg-cobalt/8">
              Comprobante ({r.proofType === "application/pdf" ? "PDF" : "imagen"})
            </a>
          ) : null}
          {r.status === "pending" ? (
            <>
              <Button variant="primary" className="min-h-10 px-5 py-2" disabled={busyId === r.id} onClick={() => void approve(r)}>
                {busyId === r.id ? "Aprobando…" : "Aprobar"}
              </Button>
              <Button variant="ghost" className="min-h-10 px-5 py-2" disabled={busyId === r.id} onClick={() => setRejecting(r)}>
                Rechazar
              </Button>
            </>
          ) : null}
        </>
      ),
    },
  ];

  return (
    <section aria-labelledby="unlocks-title">
      <AdminPageHeader id="unlocks-title" title="Desbloqueos" description="Usuarios que han pagado fuera de la web y piden activar su recetario. Revisa el comprobante: al aprobar recibe el acceso; al rechazar ve tu motivo." />

      <FilterPanel activeCount={active}>
        <form onSubmit={apply} role="search" className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <TextField label="Usuario" name="q" type="search" placeholder="Nombre, apellidos o correo" maxLength={80} value={draft.q} onChange={set("q")} />
          </div>
          <label className="text-sm font-semibold text-cobalt">
            <span className="mb-1.5 block px-1">Estado</span>
            <select className={select} value={draft.status} onChange={set("status")}>
              <option value="pending">Pendientes</option>
              <option value="">Todas</option>
              <option value="paid">Aprobadas</option>
              <option value="rejected">Rechazadas</option>
            </select>
          </label>
          <label className="text-sm font-semibold text-cobalt">
            <span className="mb-1.5 block px-1">Recetario</span>
            <select className={select} value={draft.recetario} onChange={set("recetario")}>
              <option value="">Todos</option>
              {recetarios?.map((r) => (
                <option key={r.id} value={r.id}>
                  {(r.published ?? r.draft)?.content.title ?? r.slug}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold text-cobalt">
            <span className="mb-1.5 block px-1">Método de pago</span>
            <select className={select} value={draft.method} onChange={set("method")}>
              <option value="">Todos</option>
              {MANUAL_METHODS.map((m) => (
                <option key={m} value={m}>{methodLabel(m)}</option>
              ))}
            </select>
          </label>
          <div className="flex flex-wrap items-end gap-2 sm:col-span-2 lg:col-span-2 lg:justify-end">
            <Button type="submit" variant="primary">Buscar</Button>
            <Button variant="ghost" onClick={clear} disabled={!active && !draft.q}>Quitar filtros</Button>
          </div>
        </form>
      </FilterPanel>

      {data ? (
        <p className="tnum mb-3 text-sm text-ink-soft">
          {data.total} solicitud{data.total === 1 ? "" : "es"}
          {active ? " con estos filtros" : ""} · página {page} de {pages}
        </p>
      ) : null}
      <div aria-live="polite">
        <DataTable
          caption="Solicitudes de desbloqueo"
          breakpoint="lg"
          columns={columns}
          rows={data?.items}
          getKey={(r) => r.id}
          loading={!data && !error}
          loadingLabel="Cargando solicitudes…"
          error={error ? "No se han podido cargar las solicitudes." : null}
          empty={filters.status === "pending" && !active ? "No hay solicitudes pendientes. ¡Todo al día!" : "No hay solicitudes con estos filtros."}
        />
        {data ? <Pager page={page} pages={pages} onPage={setPage} /> : null}
      </div>

      <ReasonModal
        open={rejecting !== null}
        title="Rechazar la solicitud"
        description={<><strong>{rejecting?.user?.name}</strong> verá este motivo en su centro de notificaciones, en su historial de pagos y por correo. Podrá volver a enviarlo.</>}
        label="Motivo del rechazo"
        confirmLabel="Rechazar y avisar"
        onClose={() => setRejecting(null)}
        onConfirm={async (reason) => {
          if (!rejecting) return null;
          const res = await sendJson(`/api/admin/unlocks/${rejecting.id}`, { action: "reject", reason });
          if (!res.ok) return res.data.message ?? "No se ha podido rechazar.";
          await done("Solicitud rechazada y usuario avisado.");
          return null;
        }}
      />
    </section>
  );
}
