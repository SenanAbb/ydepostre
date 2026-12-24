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

export type DeletionFilters = { q: string; status: string; page: number };
export type DeletionSummary = { pending: number; urgent: number };

/** Una página de solicitudes de eliminación con filtros, más el resumen (pendientes y urgentes). `null` mientras carga; `error` si falla. */
export function useDeletionRequests(f: DeletionFilters = { q: "", status: "", page: 1 }) {
  const params = new URLSearchParams({ page: String(f.page) });
  if (f.q) params.set("q", f.q);
  if (f.status) params.set("status", f.status);
  const { data, error, reload } = useApiResource<{ requests: DeletionRequest[]; total: number; pageSize: number; summary: DeletionSummary }>(`/api/admin/deletion-requests?${params}`);
  return { requests: data?.requests ?? null, total: data?.total ?? 0, pageSize: data?.pageSize ?? 10, summary: data?.summary ?? null, error, reload };
}
