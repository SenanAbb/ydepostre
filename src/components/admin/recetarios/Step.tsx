import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/** Un paso del editor: número (o ✓ si está completo), título, ayuda y contenido. `id` permite saltar desde la lista de pendientes. */
export function Step({ n, id, title, lead, done, optional, children }: { n: number; id: string; title: string; lead: string; done: boolean; optional?: boolean; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="card scroll-mt-[calc(var(--header-h)+1rem)] p-5 sm:p-7">
      <header className="flex items-start gap-3.5">
        <span
          aria-hidden="true"
          className={cn("grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold transition-colors", done ? "bg-cobalt text-crema-50" : "bg-rosa text-cobalt")}
        >
          {done ? "✓" : n}
        </span>
        <div className="min-w-0">
          <h2 id={`${id}-title`} className="text-h3 font-bold leading-tight text-cobalt">
            {title}
            {optional ? <span className="ml-2 align-middle text-xs font-semibold uppercase tracking-wide text-ink-soft">Opcional</span> : null}
          </h2>
          <p className="mt-1 text-[0.95rem] text-ink-soft">{lead}</p>
        </div>
      </header>
      <div className="mt-5">{children}</div>
    </section>
  );
}
