"use client";

import { useApiResource } from "./useApiResource";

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
  const { data, error, reload } = useApiResource<{ requests: DeletionRequest[] }>("/api/admin/deletion-requests");
  return { requests: data?.requests ?? null, error, reload };
}
