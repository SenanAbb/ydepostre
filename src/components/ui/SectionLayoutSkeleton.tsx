import type { ReactNode } from "react";

import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";

/**
 * Esqueleto de una zona privada completa (menú + contenido) mientras se comprueba la sesión. Repite la cuadrícula y las medidas
 * de `SectionSidebar` para que, al llegar la página real, nada se mueva: pestañas en móvil, tarjeta con avatar en escritorio.
 */
export function SectionLayoutSkeleton({ items = 5, contentClassName, children }: { items?: number; contentClassName: string; children: ReactNode }) {
  return (
    <LoadingRegion label="Cargando…" className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start lg:gap-10">
      <div className="card -mx-1 flex gap-1 overflow-hidden p-1.5 lg:mx-0 lg:flex-col lg:p-3">
        <div className="hidden items-center gap-3 px-3 pb-3 pt-2 lg:flex">
          <Skeleton className="size-11 shrink-0 rounded-full" />
          <div className="grid flex-1 gap-2">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-3 w-32" />
          </div>
        </div>
        {Array.from({ length: items }, (_, i) => (
          <Skeleton key={i} className="h-11 w-28 shrink-0 rounded-full lg:w-full" />
        ))}
      </div>
      <div className={contentClassName}>{children}</div>
    </LoadingRegion>
  );
}
