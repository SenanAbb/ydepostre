"use client";

import { accessDate, accessVia, useLibrary } from "@/components/account/useLibrary";
import { useSession } from "@/components/auth/SessionProvider";

/** Qué relación tiene quien mira con este recetario. */
export type Access =
  | { kind: "loading" }
  | { kind: "guest" } // sin sesión
  | { kind: "buyer" } // con sesión, sin el recetario
  | { kind: "ready"; via: string; date: string }
  | { kind: "verifying"; via: string; date: string }; // reservado al desbloqueo con comprobante (aún sin implementar)

/** El acceso real viene del servidor (`recetario_access`); la descarga vuelve a comprobarlo en cada petición. */
export function useAccess(slug: string): Access {
  const { user, ready } = useSession();
  const library = useLibrary();
  if (!ready) return { kind: "loading" };
  if (!user) return { kind: "guest" };
  if (!library) return { kind: "loading" };
  const owned = library.find((i) => i.slug === slug);
  return owned ? { kind: "ready", via: accessVia(owned), date: accessDate(owned.grantedAt) } : { kind: "buyer" };
}
