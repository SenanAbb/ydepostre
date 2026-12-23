"use client";

import { AccountSectionSkeleton } from "@/components/account/AccountSectionSkeleton";
import { SectionLayoutSkeleton } from "@/components/ui/SectionLayoutSkeleton";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { UserIcon } from "@/components/ui/Icons";

import { useAuthModal } from "./AuthModal";
import { Gated } from "./Gated";
import { useSession } from "./SessionProvider";

/**
 * Protege el contenido de las páginas de cuenta: sin sesión invita a entrar (abre el modal).
 * PENDIENTE: cuando estas páginas muestren datos privados reales, la protección debe repetirse en servidor (getSessionUser en la página/consulta); esto solo decide qué se pinta.
 */
export function AccountGate({ children }: { children: ReactNode }) {
  const { user, ready } = useSession();
  const { openAuth } = useAuthModal();

  const blocker = !ready ? (
    <SectionLayoutSkeleton items={6} contentClassName="min-w-0 max-w-[40rem]">
      <AccountSectionSkeleton />
    </SectionLayoutSkeleton>
  ) : !user ? (
    <EmptyState icon={<UserIcon className="size-8" />} title="Entra para ver esta página" text="Inicia sesión o crea tu cuenta para acceder a tus recetarios y compras.">
      <Button variant="primary" size="lg" onClick={() => openAuth("login")}>
        Entrar
      </Button>
      <Button variant="ghost" size="lg" onClick={() => openAuth("register")}>
        Crear cuenta
      </Button>
    </EmptyState>
  ) : null;

  return (
    <Gated blocker={blocker} userKey={user?.id ?? "anon"}>
      {children}
    </Gated>
  );
}
