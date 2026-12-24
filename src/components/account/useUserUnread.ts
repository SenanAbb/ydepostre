"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { useSession } from "@/components/auth/SessionProvider";
import { getJson } from "@/lib/api-client";

export const USER_NOTIFICATIONS_CHANGED = "ydp:user-notifications-changed";
export const announceUserNotificationsChange = () => window.dispatchEvent(new Event(USER_NOTIFICATIONS_CHANGED));

/** Avisos sin leer del usuario con sesión (0 sin sesión). Se vuelve a pedir al navegar y cuando se anuncia un cambio. */
export function useUserUnread(): number {
  const { user } = useSession();
  const signedIn = !!user;
  const pathname = usePathname();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!signedIn) return;
    let alive = true;
    const load = async () => {
      const res = await getJson<{ unread: number }>("/api/account/notifications/count");
      if (alive && res.ok) setUnread(res.data.unread ?? 0);
    };
    void load();
    window.addEventListener(USER_NOTIFICATIONS_CHANGED, load);
    return () => {
      alive = false;
      window.removeEventListener(USER_NOTIFICATIONS_CHANGED, load);
    };
  }, [signedIn, pathname]);

  return signedIn ? unread : 0;
}
