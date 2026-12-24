import type { ReactNode } from "react";

import { ChevronIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";

/** Cabecera de una sección del panel: título, descripción y acciones a la derecha. */
export function AdminPageHeader({ id, title, description, children }: { id: string; title: ReactNode; description?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-ink/12 pb-5">
      <div className="min-w-0">
        <h2 id={id} className="flex items-center gap-2.5 text-xl font-bold text-cobalt sm:text-2xl">
          {title}
        </h2>
        {description ? <p className="mt-1 max-w-[62ch] text-[0.95rem] text-ink-soft">{description}</p> : null}
      </div>
      {children ? <div className="flex flex-wrap items-center gap-2">{children}</div> : null}
    </div>
  );
}

/** Cifra destacada con su etiqueta y una línea de contexto. */
export function Stat({ label, value, hint, tone = "default" }: { label: string; value: ReactNode; hint?: ReactNode; tone?: "default" | "alert" | "gold" }) {
  return (
    <div className="panel p-5">
      <p className="text-xs font-bold uppercase tracking-wider text-ink-soft">{label}</p>
      <p className={cn("tnum mt-2 text-4xl font-bold leading-none", tone === "alert" ? "text-magenta" : "text-cobalt")}>{value}</p>
      {hint ? <p className="mt-2 text-sm text-ink-soft">{hint}</p> : null}
    </div>
  );
}

/** Etiqueta de estado. */
export function Pill({ tone, children }: { tone: string; children: ReactNode }) {
  return <span className={cn("inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[0.78rem] font-semibold", tone)}>{children}</span>;
}

/** Mensaje de lista vacía o de error dentro de un panel. */
export function PanelMessage({ tone = "neutral", children }: { tone?: "neutral" | "error"; children: ReactNode }) {
  return (
    <p role={tone === "error" ? "alert" : undefined} className={cn("px-5 py-8 text-center", tone === "error" ? "text-magenta" : "text-ink-soft")}>
      {children}
    </p>
  );
}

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
