"use client";

import { useCallback, useEffect, useState } from "react";

export type DeletionRequest = {
  id: string;
  status: "pending" | "completed" | "rejected" | "cancelled";
  requestedAt: string;
  resolvedAt: string | null;
  resolvedBy: string | null;
  note: string | null;
  user: { name: string; lastName1: string; lastName2: string; email: string; memberSince: string } | null;
  daysLeft: number | null;
};

/** Solicitudes de eliminación desde la API de administración. `null` mientras carga; `error` si falla. */
export function useDeletionRequests() {
  const [requests, setRequests] = useState<DeletionRequest[] | null>(null);
  const [error, setError] = useState(false);

  const reload = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/deletion-requests", { cache: "no-store" });
      if (!res.ok) throw new Error();
      setRequests(((await res.json()) as { requests: DeletionRequest[] }).requests);
      setError(false);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    // Lectura inicial desde el servidor (sistema externo).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
  }, [reload]);

  return { requests, error, reload };
}
