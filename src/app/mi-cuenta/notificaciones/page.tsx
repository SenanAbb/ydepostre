import type { Metadata } from "next";
import { Suspense } from "react";

import { AccountSection } from "@/components/account/AccountSection";
import { NotificationCenter } from "@/components/notifications/NotificationCenter";
import { ListSkeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = { title: "Notificaciones" };

export default function NotificacionesPage() {
  return (
    <AccountSection title="Notificaciones" lead="Tus avisos en un solo sitio: pagos, desbloqueos y cambios en tus recetarios. El equipo ve además los suyos.">
      <Suspense fallback={<ListSkeleton rows={4} label="Cargando avisos…" />}>
        <NotificationCenter />
      </Suspense>
    </AccountSection>
  );
}
