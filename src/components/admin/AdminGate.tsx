"use client";

import { ListSkeleton, LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import type { ReactNode } from "react";

import { useAuthModal } from "@/components/auth/AuthModal";
import { Gated } from "@/components/auth/Gated";
import { useSession } from "@/components/auth/SessionProvider";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { LockIcon } from "@/components/ui/Icons";
import { isAdmin } from "@/lib/auth/roles";

import { ADMIN_WIDTH } from "./AdminShell";

/**
 * Solo muestra el panel al personal (admin y superadmin). Esto solo decide qué se pinta: cada ruta de /api/admin
 * vuelve a comprobar el rol en servidor, así que un usuario normal no obtiene datos aunque salte esta puerta.
 */
export function AdminGate({ children }: { children: ReactNode }) {
  const { user, ready } = useSession();
  const { openAuth } = useAuthModal();

  const blocker = !ready ? (
    <LoadingRegion label="Cargando…">
      <div className="flex h-12 items-center gap-3 border-b border-ink/12">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-5 w-32" />
      </div>
      <div className="mt-6">
        <ListSkeleton rows={3} />
      </div>
    </LoadingRegion>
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
    <Gated blocker={blocker && <div className={`${ADMIN_WIDTH} py-12`}>{blocker}</div>} userKey={user?.id ?? "anon"}>
      {children}
    </Gated>
  );
}
