"use client";

import type { AdminRecetario } from "@/lib/recetarios/dto";

import { useApiResource } from "../useApiResource";

/** Lista de recetarios (`null` mientras carga; `error` si falla). */
export function useAdminRecetarios() {
  const { data, error, reload } = useApiResource<{ recetarios: AdminRecetario[] }>("/api/admin/recetarios");
  return { data: data?.recetarios ?? null, error, reload };
}

export type RecetarioFilters = { q: string; status: string; page: number };

/** Una página de recetarios con filtros (paginado en servidor). */
export function useAdminRecetariosPage(f: RecetarioFilters) {
  const params = new URLSearchParams({ page: String(f.page) });
  if (f.q) params.set("q", f.q);
  if (f.status) params.set("status", f.status);
  const { data, error, reload } = useApiResource<{ recetarios: AdminRecetario[]; total: number; pageSize: number }>(`/api/admin/recetarios?${params}`);
  return { data, error, reload };
}

/** Un recetario por id (`null` mientras carga; `error` si falla o no existe). */
export function useAdminRecetario(id: string) {
  const { data, error, reload } = useApiResource<{ recetario: AdminRecetario }>(`/api/admin/recetarios/${id}`);
  return { data: data?.recetario ?? null, error, reload };
}
