"use client";

import { useUserUnread } from "@/components/account/useUserUnread";
import { useStaffCounts } from "@/components/admin/useStaffUnread";

/**
 * Contadores del centro de notificaciones unificado: `mine` (avisos propios sin leer), `team` (avisos del equipo sin leer, solo admin)
 * y `total` = lo que muestra la campana (propios + lo que pide atención al equipo, sin contar dos veces una solicitud y su aviso).
 */
export function useNotificationCounts() {
  const mine = useUserUnread();
  const { unread: team, attention } = useStaffCounts();
  return { mine, team, total: mine + attention };
}
