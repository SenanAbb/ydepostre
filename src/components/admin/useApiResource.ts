"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { getJson } from "@/lib/api-client";

/**
 * Carga de un recurso de la API (GET): `data` es null hasta la primera carga y `error` se activa si falla (404 incluido).
 * Si cambia la URL mientras hay una petición en vuelo, la respuesta vieja se ignora.
 */
export function useApiResource<T extends object>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState(false);
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const mine = ++latest.current;
    const res = await getJson<T>(url);
    if (mine !== latest.current) return;
    if (res.ok) setData(res.data as T);
    setError(!res.ok);
  }, [url]);

  useEffect(() => {
    // Lectura desde el servidor (sistema externo) al montar y cada vez que cambia la URL.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
  }, [reload]);

  return { data, error, reload };
}
