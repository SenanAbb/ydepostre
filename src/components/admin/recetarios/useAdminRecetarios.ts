"use client";

import { useCallback, useEffect, useState } from "react";

import type { AdminRecetario } from "@/lib/recetarios/dto";

/** Carga de un recurso de la API de administración: `null` mientras carga; `error` si falla (404 incluido). */
function useAdminResource<T>(url: string, pick: (body: never) => T) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState(false);

  const reload = useCallback(async () => {
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error();
      setData(pick((await res.json()) as never));
      setError(false);
    } catch {
      setError(true);
    }
    // `pick` es una función estable declarada fuera del componente.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  useEffect(() => {
    // Lectura desde el servidor (sistema externo).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
  }, [reload]);

  return { data, error, reload };
}

const pickList = (b: { recetarios: AdminRecetario[] }) => b.recetarios;
const pickOne = (b: { recetario: AdminRecetario }) => b.recetario;

export const useAdminRecetarios = () => useAdminResource("/api/admin/recetarios", pickList);
export const useAdminRecetario = (id: string) => useAdminResource(`/api/admin/recetarios/${id}`, pickOne);
