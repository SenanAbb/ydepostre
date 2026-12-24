import type { ReactNode } from "react";

import { PageTransition } from "@/components/motion/PageTransition";

/** Marco del panel: `<main>` que arranca justo bajo la cabecera del sitio. La banda de título, la navegación y el contenido los pone el layout. */
export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <PageTransition>
      <main id="contenido" data-surface="crema" className="relative min-h-[70svh] pt-(--header-h)">
        {children}
      </main>
    </PageTransition>
  );
}

/** Ancho común del panel (banda, navegación y contenido alineados). */
export const ADMIN_WIDTH = "mx-auto w-full max-w-[88rem] px-[var(--gutter)] 2xl:px-10";
