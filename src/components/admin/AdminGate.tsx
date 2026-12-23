"use client";

import { SectionLayoutSkeleton } from "@/components/ui/SectionLayoutSkeleton";
import { ListSkeleton } from "@/components/ui/Skeleton";
import type { ReactNode } from "react";

import { useAuthModal } from "@/components/auth/AuthModal";
import { Gated } from "@/components/auth/Gated";
import { useSession } from "@/components/auth/SessionProvider";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { LockIcon } from "@/components/ui/Icons";
import { isAdmin } from "@/lib/auth/roles";

/**
 * Solo muestra el panel al personal (admin y superadmin). Esto solo decide qué se pinta: cada ruta de /api/admin
 * vuelve a comprobar el rol en servidor, así que un usuario normal no obtiene datos aunque salte esta puerta.
 */
export function AdminGate({ children }: { children: ReactNode }) {
  const { user, ready } = useSession();
  const { openAuth } = useAuthModal();

  const blocker = !ready ? (
    <SectionLayoutSkeleton items={4} contentClassName="min-w-0 max-w-[48rem]">
      <ListSkeleton rows={3} />
    </SectionLayoutSkeleton>
  ) : !user ? (
    <EmptyState icon={<LockIcon className="size-8" />} title="Entra para continuar" text="El panel de administración es solo para el equipo.">
      <Button variant="primary" size="lg" onClick={() => openAuth("login")}>
        Entrar
      </Button>
    </EmptyState>
  ) : !isAdmin(user.role) ? (
    <EmptyState icon={<LockIcon className="size-8" />} title="No tienes acceso a esta zona" text="El panel de administración es solo para el equipo.">
      <ButtonLink href="/" variant="primary" size="lg">
        Volver al inicio
      </ButtonLink>
    </EmptyState>
  ) : null;

  return (
    <Gated blocker={blocker} userKey={user?.id ?? "anon"}>
      {children}
    </Gated>
  );
}
