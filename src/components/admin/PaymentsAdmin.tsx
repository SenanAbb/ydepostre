"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Pager } from "@/components/ui/Pager";
import { fmtMoney, methodLabel } from "@/lib/currency";
import { PAYMENT_KIND_LABEL, PAYMENT_STATUS, paymentStatus, type AdminPaymentDto } from "@/lib/payment-status";

import { useAdminRecetarios } from "./recetarios/useAdminRecetarios";
import { useApiResource } from "./useApiResource";
import { AdminPageHeader, FilterPanel, Pill } from "./ui";

type Data = {
  payments: AdminPaymentDto[];
  total: number;
  pageSize: number;
  summary: { paidCount: number; paidBaseUsdCents: number };
  eur: { perUsd: number; source: string; fetchedAt: string; live: boolean } | null;
};

const fmt = (iso: string) => new Date(iso).toLocaleString("es", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const select = "min-h-12 w-full rounded-full border-2 border-ink/20 bg-field px-5 text-ink";
const label = "text-sm font-semibold text-cobalt";

const EMPTY = { status: "", q: "", recetario: "", currency: "", method: "", from: "", to: "" };
const METHODS = ["card", "paypal", "link"] as const;

const COLUMNS: Column<AdminPaymentDto>[] = [
  { key: "date", header: "Fecha", cellClassName: "tnum text-sm text-ink-soft", cell: (p) => fmt(p.createdAt) },
  {
    key: "user",
    header: "Usuario",
    cell: (p) => (
      <>
        <p className="font-semibold text-cobalt">{p.user?.name ?? "—"}</p>
        <p className="break-all text-sm text-ink-soft">{p.user?.email}</p>
      </>
    ),
  },
  {
    key: "recetario",
    header: "Recetario",
    cell: (p) => (
      <>
        <p className="font-semibold text-cobalt">{p.recetario.title}</p>
        <p className="text-sm text-ink-soft">{PAYMENT_KIND_LABEL[p.kind] ?? p.kind}</p>
      </>
    ),
  },
  {
    key: "amount",
    header: "Importe",
    cellClassName: "tnum",
    cell: (p) => (
      <>
        <p className="font-bold text-cobalt-900">{fmtMoney(p.amountCents, p.currency)}</p>
        {p.currency !== "USD" ? <p className="text-sm text-ink-soft">base {fmtMoney(p.baseUsdCents, "USD")}</p> : null}
      </>
    ),
  },
  { key: "method", header: "Método", cellClassName: "text-sm text-ink-soft", cell: (p) => methodLabel(p.method) },
  {
    key: "invoice",
    header: "Factura",
    cellClassName: "text-sm",
    cell: (p) =>
      p.invoice ? (
        <>
          <span className="tnum block text-ink-soft">{p.invoice}</span>
          {p.receiptUrl ? (
            <a href={p.receiptUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-cobalt underline underline-offset-2">
              Ver recibo
            </a>
          ) : null}
        </>
      ) : (
        <span className="text-ink-soft">—</span>
      ),
  },
  {
    key: "status",
    header: "Estado",
    align: "right",
    cell: (p) => {
      const st = paymentStatus(p.status, p.kind);
      return (
        <>
          <Pill tone={st.tone}>{st.label}</Pill>
          {p.failureReason && p.status !== "paid" ? <p className="mt-1 text-xs text-ink-soft">{p.failureReason}</p> : null}
        </>
      );
    },
  },
];

/** Todos los pagos y desbloqueos, con filtros (usuario, recetario, estado, divisa, método, fechas), resumen y la tasa USD→EUR vigente. */
export function PaymentsAdmin() {
  const [draft, setDraft] = useState(EMPTY);
  const [filters, setFilters] = useState(EMPTY);
  const [page, setPage] = useState(1);
  const params = new URLSearchParams({ ...filters, page: String(page) });
  const { data, error } = useApiResource<Data>(`/api/admin/payments?${params}`);
  const { data: recetarios } = useAdminRecetarios();
  const eur = data?.eur;
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const active = Object.values(filters).some(Boolean);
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

  return (
    <section aria-labelledby="payments-title">
      <AdminPageHeader id="payments-title" title="Pagos" description="Compras con Stripe y desbloqueos con comprobante (estos se revisan en «Desbloqueos»). Cada compra confirmada concede el acceso y genera su número de factura." />

      <div className="panel mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-4">
        <p className="text-sm font-bold uppercase tracking-wider text-ink-soft">Tasa USD → EUR</p>
        {data ? (
          eur ? (
            <p className="text-sm text-ink-soft">
              <strong className="tnum text-lg text-cobalt">1 US$ = {eur.perUsd.toFixed(4).replace(".", ",")} €</strong> · {eur.source} · actualizada {fmt(eur.fetchedAt)}
              {eur.live ? "" : " · API sin respuesta: se usa la última tasa guardada"}
            </p>
          ) : (
            <p className="text-sm font-semibold text-magenta">Sin tasa disponible: ahora solo se cobra en dólares.</p>
          )
        ) : (
          <p className="text-sm text-ink-soft">Cargando…</p>
        )}
      </div>

      <FilterPanel activeCount={Object.values(filters).filter(Boolean).length}>
      <form onSubmit={apply} role="search" className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <TextField label="Usuario" name="q" type="search" placeholder="Nombre, apellidos o correo" maxLength={80} value={draft.q} onChange={set("q")} />
        </div>
        <label className={label}>
          <span className="mb-1.5 block px-1">Recetario</span>
          <select className={select} value={draft.recetario} onChange={set("recetario")}>
            <option value="">Todos</option>
            {(recetarios ?? []).map((r) => (
              <option key={r.id} value={r.id}>
                {(r.draft ?? r.published)?.content.title || r.slug}
              </option>
            ))}
          </select>
        </label>
        <label className={label}>
          <span className="mb-1.5 block px-1">Estado</span>
          <select className={select} value={draft.status} onChange={set("status")}>
            <option value="">Todos</option>
            {Object.entries(PAYMENT_STATUS).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
        </label>
        <label className={label}>
          <span className="mb-1.5 block px-1">Divisa</span>
          <select className={select} value={draft.currency} onChange={set("currency")}>
            <option value="">Todas</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
          </select>
        </label>
        <label className={label}>
          <span className="mb-1.5 block px-1">Método</span>
          <select className={select} value={draft.method} onChange={set("method")}>
            <option value="">Todos</option>
            {METHODS.map((m) => (
              <option key={m} value={m}>
                {methodLabel(m)}
              </option>
            ))}
          </select>
        </label>
        <label className={label}>
          <span className="mb-1.5 block px-1">Desde</span>
          <input type="date" className={select} value={draft.from} max={draft.to || undefined} onChange={set("from")} />
        </label>
        <label className={label}>
          <span className="mb-1.5 block px-1">Hasta</span>
          <input type="date" className={select} value={draft.to} min={draft.from || undefined} onChange={set("to")} />
        </label>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-4 lg:justify-end">
          {active ? (
            <Button variant="ghost" onClick={clear}>
              Limpiar filtros
            </Button>
          ) : null}
          <Button type="submit" variant="primary" className="flex-1 lg:flex-none">
            Filtrar
          </Button>
        </div>
      </form>
      </FilterPanel>

      {data ? (
        <p className="tnum mb-3 text-sm text-ink-soft">
          {data.total} pago{data.total === 1 ? "" : "s"}
          {active ? " con estos filtros" : ""} · {data.summary.paidCount} cobrado{data.summary.paidCount === 1 ? "" : "s"} por <strong className="text-cobalt">{fmtMoney(data.summary.paidBaseUsdCents, "USD")}</strong> (base USD) · página {page} de {pages}
        </p>
      ) : null}

      <div aria-live="polite">
        <DataTable
          caption="Pagos"
          breakpoint="lg"
          columns={COLUMNS}
          rows={data?.payments}
          getKey={(p) => p.id}
          loading={!data && !error}
          loadingLabel="Cargando pagos…"
          error={error ? "No se han podido cargar los pagos." : null}
          empty={active ? "No hay pagos con estos filtros." : "Todavía no hay pagos."}
        />
        {data ? <Pager page={page} pages={pages} onPage={setPage} /> : null}
      </div>
    </section>
  );
}
