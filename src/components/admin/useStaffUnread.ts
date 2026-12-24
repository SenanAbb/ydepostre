"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { useSession } from "@/components/auth/SessionProvider";
import { getJson } from "@/lib/api-client";
import { isAdmin } from "@/lib/auth/roles";

import { NOTIFICATIONS_CHANGED } from "./admin-events";

/** Avisos sin leer del equipo para el punto de la navegación del sitio. Solo consulta si la sesión es de admin; 0 en otro caso. */
export function useStaffUnread(): number {
  const { user } = useSession();
  const staff = !!user && isAdmin(user.role);
  const pathname = usePathname();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!staff) return;
    let alive = true;
    const load = async () => {
      const res = await getJson<{ unread: number }>("/api/admin/notifications/count");
      if (alive && res.ok) setUnread(res.data.unread ?? 0);
    };
    void load();
    window.addEventListener(NOTIFICATIONS_CHANGED, load);
    return () => {
      alive = false;
      window.removeEventListener(NOTIFICATIONS_CHANGED, load);
    };
  }, [staff, pathname]);

  return staff ? unread : 0;
}
