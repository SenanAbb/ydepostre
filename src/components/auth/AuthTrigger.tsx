"use client";

import type { ReactNode } from "react";

import { useAuthModal } from "./AuthModal";
import type { AuthView } from "./types";

/** Botón sin estilo propio que abre el modal de acceso. Para usarlo desde server components (p. ej. el pie). */
export function AuthTrigger({ view, className, children }: { view: AuthView; className?: string; children: ReactNode }) {
  const { openAuth } = useAuthModal();
  return (
    <button type="button" className={className} onClick={() => openAuth(view)}>
      {children}
    </button>
  );
}
