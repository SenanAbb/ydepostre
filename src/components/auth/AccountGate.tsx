"use client";

import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { UserIcon } from "@/components/ui/Icons";

import { useAuthModal } from "./AuthModal";
import { useSession } from "./SessionProvider";

/**
 * Protege el contenido de las páginas de cuenta: sin sesión invita a entrar (abre el modal).
 * PENDIENTE DE BACK: la protección real es en servidor (middleware/proxy + comprobación de sesión).
 */
export function AccountGate({ children }: { children: ReactNode }) {
  const { user, ready } = useSession();
  const { openAuth } = useAuthModal();

  if (!ready) return <div aria-hidden="true" className="min-h-64" />;
  if (!user) {
    return (
      <EmptyState icon={<UserIcon className="size-8" />} title="Entra para ver esta página" text="Inicia sesión o crea tu cuenta para acceder a tus recetarios y compras.">
        <Button variant="primary" size="lg" onClick={() => openAuth("login")}>
          Entrar
        </Button>
        <Button variant="ghost" size="lg" onClick={() => openAuth("register")}>
          Crear cuenta
        </Button>
      </EmptyState>
    );
  }
  return <>{children}</>;
}
