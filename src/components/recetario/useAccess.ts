"use client";

import { useSession } from "@/components/auth/SessionProvider";
import { MY_RECETARIOS, type OwnedStatus } from "@/lib/content";

/** Qué relación tiene quien mira con este recetario. */
export type Access =
  | { kind: "loading" }
  | { kind: "guest" } // sin sesión
  | { kind: "buyer" } // con sesión, sin el recetario
  | { kind: "ready"; via: string; date: string }
  | { kind: "verifying"; via: string; date: string };

/**
 * PENDIENTE DE BACK: el acceso real se verifica en servidor (compra, desbloqueo manual, comprobante en revisión).
 * Aquí sale de la biblioteca de ejemplo del usuario de prueba.
 */
export function useAccess(slug: string): Access {
  const { user, ready } = useSession();
  if (!ready) return { kind: "loading" };
  if (!user) return { kind: "guest" };
  const owned: { slug: string; date: string; status: OwnedStatus } | undefined = (MY_RECETARIOS[user.email] ?? []).find(
    (m) => m.slug === slug,
  );
  if (!owned) return { kind: "buyer" };
  return { kind: owned.status.kind, via: owned.status.via, date: owned.date };
}
