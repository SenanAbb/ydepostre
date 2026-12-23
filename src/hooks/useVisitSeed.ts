"use client";

import { useSyncExternalStore } from "react";

const KEY = "ydp-visit-seed";

const subscribe = () => () => {};
const newSeed = () => Math.floor(Math.random() * 1_000_000) + 1;
let fallback: number | undefined;

/** Una semilla por visita (pestaña): se mantiene al navegar y cambia al abrir la web de nuevo. */
function readSeed(): number {
  try {
    const saved = sessionStorage.getItem(KEY);
    if (saved) return Number(saved);
    const fresh = newSeed();
    sessionStorage.setItem(KEY, String(fresh));
    return fresh;
  } catch {
    // Sin sessionStorage (modo privado estricto): una semilla por carga.
    return (fallback ??= newSeed());
  }
}

/**
 * Semilla aleatoria por visita para la decoración. `null` en el servidor y en la hidratación
 * (así el HTML coincide); en el navegador pasa a tener valor y la decoración aparece con un fundido.
 */
export function useVisitSeed(): number | null {
  return useSyncExternalStore(subscribe, readSeed, () => null);
}
