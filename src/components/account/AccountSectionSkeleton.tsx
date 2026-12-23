import { FormSkeleton, Skeleton } from "@/components/ui/Skeleton";

/** Hueco de una sección de la cuenta mientras llega: misma tarjeta y título que `AccountSection`. */
export function AccountSectionSkeleton() {
  return (
    <div className="card p-5 sm:p-7">
      <Skeleton className="h-7 w-2/5" />
      <Skeleton className="mt-3 h-4 w-3/4" />
      <div className="mt-6">
        <FormSkeleton fields={3} label="Cargando la sección…" />
      </div>
    </div>
  );
}
