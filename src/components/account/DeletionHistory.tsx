"use client";

import { useEffect, useState } from "react";

import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";

type Item = { id: string; status: "pending" | "completed" | "rejected" | "cancelled"; requestedAt: string; resolvedAt: string | null; note: string | null };

const STATUS = {
  pending: { label: "En revisión", tone: "bg-gold-300/40 text-cobalt-900" },
  completed: { label: "Eliminada", tone: "bg-cobalt/10 text-cobalt" },
  rejected: { label: "Rechazada", tone: "bg-magenta/10 text-magenta" },
  cancelled: { label: "Cancelada por ti", tone: "bg-ink/10 text-ink-soft" },
} as const;

const fmt = (iso: string) => new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });

/** Historial de solicitudes de eliminación de la cuenta, con el motivo cuando un admin la ha rechazado. No se pinta si no hay ninguna. */
export function DeletionHistory() {
  const [items, setItems] = useState<Item[] | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/account/deletion-history", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { requests: [] }))
      .then((b: { requests: Item[] }) => alive && setItems(b.requests))
      .catch(() => alive && setItems([]));
    return () => {
      alive = false;
    };
  }, []);

  if (items === null)
    return (
      <div role="status" aria-busy="true" className="card grid gap-3 p-5 sm:p-7">
        <span className="sr-only">Cargando el historial…</span>
        <Skeleton className="h-6 w-2/5" />
        <Skeleton className="h-16 w-full" />
      </div>
    );
  if (!items.length) return null;

  return (
    <section aria-labelledby="deletion-history" className="card fade-in p-5 sm:p-7">
      <h2 id="deletion-history" className="text-h3 font-bold text-cobalt">
        Historial de solicitudes de eliminación
      </h2>
      <ul className="mt-4 divide-y divide-ink/10">
        {items.map((r) => (
          <li key={r.id} className="py-3 first:pt-0 last:pb-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-cobalt">Pedida el {fmt(r.requestedAt)}</p>
              <p className={cn("rounded-full px-3 py-0.5 text-[0.8rem] font-semibold", STATUS[r.status].tone)}>{STATUS[r.status].label}</p>
            </div>
            {r.resolvedAt ? <p className="text-sm text-ink-soft">Resuelta el {fmt(r.resolvedAt)}</p> : null}
            {r.note ? (
              <p className="mt-2 rounded-2xl bg-magenta/5 p-3 text-[0.95rem] text-ink">
                <span className="font-semibold text-magenta">Motivo del rechazo: </span>
                {r.note}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
