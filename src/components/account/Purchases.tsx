"use client";

import Link from "next/link";
import { useState } from "react";

import { useApiResource } from "@/components/admin/useApiResource";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { CardIcon } from "@/components/ui/Icons";
import { FilterPanel } from "@/components/ui/FilterPanel";
import { Pager } from "@/components/ui/Pager";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { fmtMoney, methodLabel } from "@/lib/currency";
import { PAYMENT_KIND_LABEL, paymentStatus, type PaymentDto } from "@/lib/payment-status";
import { cn } from "@/lib/cn";

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" });

const select = "min-h-12 w-full rounded-full border-2 border-ink/20 bg-field px-5 text-ink";

/** Historial de pagos del usuario: caja de filtros (estado y tipo), cada pago con su importe, método, estado, factura y recibo, y paginación. */
export function Purchases() {
  const [filters, setFilters] = useState({ status: "", kind: "" });
  const [page, setPage] = useState(1);
  const params = new URLSearchParams({ page: String(page) });
  if (filters.status) params.set("status", filters.status);
  if (filters.kind) params.set("kind", filters.kind);
  const { data, error } = useApiResource<{ payments: PaymentDto[]; total: number; pageSize: number }>(`/api/account/payments?${params}`);
  const active = (filters.status ? 1 : 0) + (filters.kind ? 1 : 0);
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const change = (patch: Partial<typeof filters>) => {
    setFilters({ ...filters, ...patch });
    setPage(1);
  };

  if (error) return <p role="alert" className="text-magenta">No hemos podido cargar tus pagos.</p>;
  if (!data) return <ListSkeleton rows={3} label="Cargando tus pagos…" />;
  const rows = data.payments;

  return (
    <div className="fade-in">
      <FilterPanel activeCount={active}>
        <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5">
          <label className="text-sm font-semibold text-cobalt">
            <span className="mb-1.5 block px-1">Estado</span>
            <select className={select} value={filters.status} onChange={(e) => change({ status: e.target.value })}>
              <option value="">Todos</option>
              <option value="paid">Pagados o aprobados</option>
              <option value="pending">En revisión</option>
              <option value="rejected">Rechazados</option>
              <option value="failed">Fallidos</option>
              <option value="refunded">Reembolsados</option>
            </select>
          </label>
          <label className="text-sm font-semibold text-cobalt">
            <span className="mb-1.5 block px-1">Tipo</span>
            <select className={select} value={filters.kind} onChange={(e) => change({ kind: e.target.value })}>
              <option value="">Todos</option>
              <option value="purchase">Compras</option>
              <option value="unlock">Desbloqueos</option>
            </select>
          </label>
        </div>
      </FilterPanel>

      {rows.length === 0 ? (
        active ? (
          <p className="panel px-5 py-10 text-center text-ink-soft">No hay pagos con estos filtros.</p>
        ) : (
          <EmptyState icon={<CardIcon className="size-8" />} title="Aún no has comprado nada" text="Tus compras y el estado de cada pago aparecerán aquí.">
            <ButtonLink href="/recetarios" variant="sell" size="lg">
              Ver el catálogo
            </ButtonLink>
          </EmptyState>
        )
      ) : (
        <>
          <p className="tnum mb-3 text-sm text-ink-soft">
            {data.total} pago{data.total === 1 ? "" : "s"}
            {active ? " con estos filtros" : ""} · página {page} de {pages}
          </p>
    <ul className="divide-y divide-ink/10">
      {rows.map((p) => {
        const st = paymentStatus(p.status, p.kind);
        return (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-4 first:pt-0 last:pb-0">
            <div className="min-w-0">
              <p className="font-semibold text-cobalt">
                {p.recetario.slug ? (
                  <Link href={`/recetarios/${p.recetario.slug}`} className="underline-offset-4 hover:underline">
                    {p.recetario.title}
                  </Link>
                ) : (
                  p.recetario.title
                )}
              </p>
              <p className="text-sm text-ink-soft">
                {PAYMENT_KIND_LABEL[p.kind] ?? p.kind} · {fmtDate(p.createdAt)} · {methodLabel(p.method)}{p.reference ? ` · Ref. ${p.reference}` : ""}
              </p>
              {p.kind === "unlock" && p.status === "rejected" ? (
                <p className="mt-1 text-sm text-magenta">
                  Motivo: {p.failureReason ?? "sin indicar"}
                  {p.recetario.slug ? (
                    <>
                      {" · "}
                      <Link href={`/recetarios/${p.recetario.slug}`} className="font-semibold underline underline-offset-2">Volver a pedirlo</Link>
                    </>
                  ) : null}
                </p>
              ) : null}
              {p.kind === "unlock" && p.status === "pending" ? <p className="mt-1 text-sm text-ink-soft">Estamos revisando tu comprobante.</p> : null}
              {p.invoice ? (
                <p className="text-sm text-ink-soft">
                  Factura {p.invoice}
                  {p.receiptUrl ? (
                    <>
                      {" · "}
                      <a href={p.receiptUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-cobalt underline underline-offset-2">
                        Ver recibo
                      </a>
                    </>
                  ) : null}
                </p>
              ) : null}
            </div>
            <div className="text-right">
              <p className="tnum font-bold text-cobalt-900">{fmtMoney(p.amountCents, p.currency)}</p>
              <span className={cn("mt-1 inline-block rounded-full px-2.5 py-0.5 text-[0.8rem] font-semibold", st.tone)}>{st.label}</span>
            </div>
          </li>
        );
      })}
    </ul>
          <Pager page={page} pages={pages} onPage={setPage} />
        </>
      )}
    </div>
  );
}
