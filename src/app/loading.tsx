import { Wave } from "@/components/ui/Wave";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";

/**
 * Respaldo para rutas sin `loading.tsx` propio. Solo reserva la cabecera (mismas medidas que `PageShell`): el contenido de cada
 * página es distinto y una tarjeta genérica no encajaría con lo que llega después. Sin animación de entrada, para que no parpadee.
 */
export default function Loading() {
  return (
    <main id="contenido" data-surface="crema" className="relative min-h-[70svh] pb-16 pt-[calc(var(--header-h)+2rem)] sm:pb-20">
      <LoadingRegion label="Cargando la página…" className="wrap">
        <div className="mb-8 grid max-w-[60ch] gap-3 md:mb-10">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-12 w-3/4 max-w-sm" />
          <Skeleton className="h-5 w-full" />
        </div>
      </LoadingRegion>
      <Wave />
    </main>
  );
}
