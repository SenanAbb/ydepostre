import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/** Bloque de carga con brillo animado (solo con movimiento permitido). Da forma al hueco para que el contenido no salte al llegar. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("skeleton", className)} />;
}

/** Región que anuncia «Cargando» a lectores de pantalla mientras sus esqueletos están a la vista. */
export function LoadingRegion({ label = "Cargando…", className, children }: { label?: string; className?: string; children: ReactNode }) {
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

/** Lista de filas (título + subtítulo + etiqueta), como las de cuentas, recetarios o solicitudes. */
export function ListSkeleton({ rows = 4, label }: { rows?: number; label?: string }) {
  return (
    <LoadingRegion label={label} className="grid gap-3">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="card flex items-center gap-4 !rounded-2xl p-4">
          <Skeleton className="size-12 shrink-0 rounded-full" />
          <div className="grid min-w-0 flex-1 gap-2">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-3/4" />
          </div>
          <Skeleton className="hidden h-7 w-20 rounded-full sm:block" />
        </div>
      ))}
    </LoadingRegion>
  );
}

/** Formulario o ficha: título y varios campos. */
export function FormSkeleton({ fields = 3, label }: { fields?: number; label?: string }) {
  return (
    <LoadingRegion label={label} className="grid gap-5">
      <Skeleton className="h-7 w-2/5" />
      {Array.from({ length: fields }, (_, i) => (
        <div key={i} className="grid gap-2">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-12 w-full rounded-full" />
        </div>
      ))}
      <Skeleton className="h-12 w-40 rounded-full" />
    </LoadingRegion>
  );
}
