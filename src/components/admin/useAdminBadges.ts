"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { DELETION_CHANGED, NOTIFICATIONS_CHANGED, UNLOCKS_CHANGED } from "./admin-events";
import { useApiResource } from "./useApiResource";

/**
 * Contadores de la barra del panel: solicitudes de eliminación pendientes y avisos sin leer (`null` mientras cargan).
 * Se actualizan al navegar y cuando una pantalla anuncia un cambio.
 */
export function useAdminBadges() {
  const deletions = useApiResource<{ pending: number }>("/api/admin/deletion-requests/count");
  const unlocks = useApiResource<{ pending: number }>("/api/admin/unlocks/count");
  const notifications = useApiResource<{ unread: number }>("/api/admin/notifications/count");
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);
  const { reload: reloadDeletions } = deletions;
  const { reload: reloadNotifications } = notifications;
  const { reload: reloadUnlocks } = unlocks;

  useEffect(() => {
    // La primera carga ya la hace cada recurso; después, recarga al cambiar de ruta.
    if (lastPath.current !== null && lastPath.current !== pathname) {
      void reloadDeletions();
      void reloadNotifications();
      void reloadUnlocks();
    }
    lastPath.current = pathname;
    window.addEventListener(DELETION_CHANGED, reloadDeletions);
    window.addEventListener(NOTIFICATIONS_CHANGED, reloadNotifications);
    window.addEventListener(UNLOCKS_CHANGED, reloadUnlocks);
    return () => {
      window.removeEventListener(DELETION_CHANGED, reloadDeletions);
      window.removeEventListener(NOTIFICATIONS_CHANGED, reloadNotifications);
      window.removeEventListener(UNLOCKS_CHANGED, reloadUnlocks);
    };
  }, [pathname, reloadDeletions, reloadNotifications, reloadUnlocks]);

  return { deletions: deletions.data?.pending ?? 0, unlocks: unlocks.data?.pending ?? 0, unread: notifications.data?.unread ?? 0 };
}
