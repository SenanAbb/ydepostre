"use client";

import type { AdminRecetario } from "@/lib/recetarios/dto";

import { useApiResource } from "../useApiResource";

/** Lista de recetarios (`null` mientras carga; `error` si falla). */
export function useAdminRecetarios() {
  const { data, error, reload } = useApiResource<{ recetarios: AdminRecetario[] }>("/api/admin/recetarios");
  return { data: data?.recetarios ?? null, error, reload };
}

/** Un recetario por id (`null` mientras carga; `error` si falla o no existe). */
export function useAdminRecetario(id: string) {
  const { data, error, reload } = useApiResource<{ recetario: AdminRecetario }>(`/api/admin/recetarios/${id}`);
  return { data: data?.recetario ?? null, error, reload };
}
