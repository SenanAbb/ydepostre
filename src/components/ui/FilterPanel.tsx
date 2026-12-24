import type { ReactNode } from "react";

import { ChevronIcon } from "./Icons";

/** Caja de filtros plegable (cerrada por defecto): el título muestra cuántos filtros hay activos aunque esté cerrada. */
export function FilterPanel({ activeCount, children, defaultOpen = false }: { activeCount: number; children: ReactNode; defaultOpen?: boolean }) {
  return (
    <details open={defaultOpen} className="panel group mb-4">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 font-bold text-cobalt [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2.5">
          Filtros
          {activeCount > 0 ? <span className="tnum grid min-w-6 place-items-center rounded-full bg-cobalt px-1.5 text-xs font-bold leading-6 text-crema-50">{activeCount}</span> : null}
        </span>
        <ChevronIcon className="size-5 transition-transform group-open:rotate-90" />
      </summary>
      <div className="border-t border-ink/10">{children}</div>
    </details>
  );
}
