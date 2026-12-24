"use client";

import { accessDate, accessVia, useLibraryState } from "@/components/account/useLibrary";
import { useSession } from "@/components/auth/SessionProvider";

/** Qué relación tiene quien mira con este recetario. */
export type Access =
  | { kind: "loading" }
  | { kind: "guest" } // sin sesión
  | { kind: "buyer" } // con sesión, sin el recetario
  | { kind: "ready"; via: string; date: string }
  | { kind: "verifying" } // solicitud de desbloqueo con comprobante en revisión
  | { kind: "revoked" }; // la tienda retiró el acceso

/** El acceso real viene del servidor (`recetario_access`); la descarga vuelve a comprobarlo en cada petición. */
export function useAccess(slug: string): Access {
  const { user, ready } = useSession();
  const state = useLibraryState();
  if (!ready) return { kind: "loading" };
  if (!user) return { kind: "guest" };
  if (!state) return { kind: "loading" };
  const owned = state.items.find((i) => i.slug === slug);
  if (owned) return { kind: "ready", via: accessVia(owned), date: accessDate(owned.grantedAt) };
  if (state.revoked.includes(slug)) return { kind: "revoked" };
  return state.pending.includes(slug) ? { kind: "verifying" } : { kind: "buyer" };
}
