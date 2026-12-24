import type { ReactNode } from "react";

import { PageTransition } from "@/components/motion/PageTransition";

import { PageDecor } from "./PageDecor";
import { Wave } from "./Wave";

type Props = { eyebrow: string; title: ReactNode; lead?: string; children: ReactNode };

/** Estructura común de las páginas interiores: transición de página, cabecera con título y contenido. */
export function PageShell({ eyebrow, title, lead, children }: Props) {
  return (
    <PageTransition>
      <main
        id="contenido"
        data-surface="crema"
        className="relative min-h-[70svh] pb-16 pt-[calc(var(--header-h)+2rem)] sm:pb-20"
      >
        <PageDecor />
        <div className="wrap">
          <header className="enter mb-8 max-w-[60ch] md:mb-10">
            <span className="eyebrow">{eyebrow}</span>
            <h1 className="mt-3 text-h2">{title}</h1>
            {lead ? <p className="lead mt-3">{lead}</p> : null}
          </header>
          {children}
        </div>
        <Wave />
      </main>
    </PageTransition>
  );
}
