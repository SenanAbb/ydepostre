"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { DELETION_CHANGED } from "./deletion-events";

/** Número de solicitudes de eliminación pendientes (`null` mientras carga). Se actualiza al navegar y al resolver una. */
export function usePendingDeletions() {
  const [pending, setPending] = useState<number | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch("/api/admin/deletion-requests/count", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((b: { pending: number } | null) => alive && b && setPending(b.pending))
        .catch(() => {});
    load();
    window.addEventListener(DELETION_CHANGED, load);
    return () => {
      alive = false;
      window.removeEventListener(DELETION_CHANGED, load);
    };
  }, [pathname]);

  return pending;
}
