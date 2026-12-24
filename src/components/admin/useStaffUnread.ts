"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { useSession } from "@/components/auth/SessionProvider";
import { getJson } from "@/lib/api-client";
import { isAdmin } from "@/lib/auth/roles";

import { DELETION_CHANGED, NOTIFICATIONS_CHANGED, UNLOCKS_CHANGED } from "./admin-events";

/** Lo que pide atención al equipo (avisos sin leer + desbloqueos y eliminaciones pendientes) para el indicador de la navegación del sitio. Solo consulta si la sesión es de admin; 0 en otro caso. */
export function useStaffUnread(): number {
  return useStaffCounts().attention;
}

/** `unread` = avisos del equipo sin leer; `attention` = esos + lo que sigue pendiente de resolver (ver `countStaffAttention`). */
export function useStaffCounts(): { unread: number; attention: number } {
  const { user } = useSession();
  const staff = !!user && isAdmin(user.role);
  const pathname = usePathname();
  const [counts, setCounts] = useState({ unread: 0, attention: 0 });

  useEffect(() => {
    if (!staff) return;
    let alive = true;
    const load = async () => {
      const res = await getJson<{ unread: number; attention: number }>("/api/admin/notifications/count");
      if (alive && res.ok) setCounts({ unread: res.data.unread ?? 0, attention: res.data.attention ?? 0 });
    };
    void load();
    window.addEventListener(NOTIFICATIONS_CHANGED, load);
    window.addEventListener(UNLOCKS_CHANGED, load);
    window.addEventListener(DELETION_CHANGED, load);
    return () => {
      alive = false;
      window.removeEventListener(NOTIFICATIONS_CHANGED, load);
      window.removeEventListener(UNLOCKS_CHANGED, load);
      window.removeEventListener(DELETION_CHANGED, load);
    };
  }, [staff, pathname]);

  return staff ? counts : { unread: 0, attention: 0 };
}
