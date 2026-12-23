"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { DELETION_CHANGED } from "./deletion-events";
import { useApiResource } from "./useApiResource";

/** Número de solicitudes de eliminación pendientes (`null` mientras carga). Se actualiza al navegar y al resolver una. */
export function usePendingDeletions() {
  const { data, reload } = useApiResource<{ pending: number }>("/api/admin/deletion-requests/count");
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    // Recarga al navegar (la ruta cambia; la primera carga ya la hace el recurso) y cuando se resuelve una solicitud.
    if (lastPath.current !== pathname) {
      if (lastPath.current !== null) void reload();
      lastPath.current = pathname;
    }
    window.addEventListener(DELETION_CHANGED, reload);
    return () => window.removeEventListener(DELETION_CHANGED, reload);
  }, [pathname, reload]);

  return data?.pending ?? null;
}
