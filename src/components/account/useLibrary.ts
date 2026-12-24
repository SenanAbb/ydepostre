"use client";

import { useCallback, useEffect, useState } from "react";

import { useSession } from "@/components/auth/SessionProvider";
import { getJson } from "@/lib/api-client";
import { methodLabel } from "@/lib/currency";

export type LibraryItem = { slug: string; source: "purchase" | "manual"; method: string | null; grantedAt: string };

/** Biblioteca del usuario más los recetarios con una solicitud en revisión o con el acceso retirado. */
export type LibraryState = { items: LibraryItem[]; pending: string[]; revoked: string[] };

export const LIBRARY_CHANGED = "ydp:library-changed";
export const announceLibraryChange = () => window.dispatchEvent(new Event(LIBRARY_CHANGED));

/** Cómo llegó el recetario al usuario, en palabras: método de pago o «Activado por la tienda». */
export const accessVia = (i: LibraryItem) => (i.source === "manual" ? "Activado por la tienda" : methodLabel(i.method));
export const accessDate = (iso: string) => new Date(iso).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" });

/** Peticiones en curso por usuario: varias tarjetas del catálogo piden la biblioteca a la vez y comparten una sola llamada. */
const inflight = new Map<string, Promise<LibraryState | null>>();
function fetchLibrary(userId: string) {
  let p = inflight.get(userId);
  if (!p) {
    p = getJson<LibraryState>("/api/account/library")
      .then((res) => (res.ok ? { items: res.data.items ?? [], pending: res.data.pending ?? [], revoked: res.data.revoked ?? [] } : null))
      .finally(() => inflight.delete(userId));
    inflight.set(userId, p);
  }
  return p;
}

/**
 * Recetarios a los que tiene acceso el usuario con sesión (`null` mientras carga o sin sesión). Se vuelve a pedir
 * cuando cambia el usuario o alguien anuncia un cambio (p. ej. al confirmar un pago).
 */
export function useLibraryState(): LibraryState | null {
  const { user } = useSession();
  const userId = user?.id ?? null;
  const [state, setState] = useState<({ userId: string } & LibraryState) | null>(null);

  const load = useCallback(async () => {
    if (!userId) return;
    const lib = await fetchLibrary(userId);
    if (lib) setState({ userId, ...lib });
  }, [userId]);

  useEffect(() => {
    // Lectura desde el servidor al montar, al cambiar de usuario y cuando se anuncia un cambio.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    window.addEventListener(LIBRARY_CHANGED, load);
    return () => window.removeEventListener(LIBRARY_CHANGED, load);
  }, [load]);

  return state && state.userId === userId ? state : null;
}

/** Solo los recetarios a los que tiene acceso (`null` mientras carga o sin sesión). */
export const useLibrary = () => useLibraryState()?.items ?? null;
