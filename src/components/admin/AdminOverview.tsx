"use client";

import Link from "next/link";

import { cn } from "@/lib/cn";

import { useDeletionRequests } from "./useDeletionRequests";

/** Resumen del panel: lo que necesita atención ahora. Por ahora, las solicitudes de eliminación pendientes. */
export function AdminOverview() {
  const { requests, error } = useDeletionRequests();
  const pending = requests?.filter((r) => r.status === "pending") ?? [];
  const urgent = pending.filter((r) => (r.daysLeft ?? 99) <= 7).length;
  const summary = error
    ? "No se han podido cargar."
    : requests === null
      ? "Cargando…"
      : pending.length
        ? `${pending.length} pendiente${pending.length > 1 ? "s" : ""}${urgent ? ` · ${urgent} con menos de 7 días` : ""}`
        : "Nada pendiente";

  return (
    <section aria-labelledby="admin-overview" className="card p-5 sm:p-7">
      <h2 id="admin-overview" className="text-h3 font-bold text-cobalt">
        Resumen
      </h2>
      <p className="mt-1.5 text-[0.95rem] text-ink-soft">Lo que necesita tu atención.</p>
      <Link
        href="/admin/solicitudes-eliminacion"
        className="mt-5 flex min-h-11 items-center justify-between gap-4 rounded-2xl bg-rosa-200/50 px-4 py-3 text-cobalt [@media(hover:hover)]:hover:bg-rosa-200"
      >
        <span>
          <span className="block font-bold">Solicitudes de eliminación</span>
          <span className="block text-sm text-ink-soft">{summary}</span>
        </span>
        {pending.length ? <span className={cn("grid size-8 place-items-center rounded-full text-sm font-bold text-white", urgent ? "bg-magenta" : "bg-cobalt")}>{pending.length}</span> : null}
      </Link>
    </section>
  );
}
