"use client";

import { useSession } from "@/components/auth/SessionProvider";
import { isAdmin } from "@/lib/auth/roles";
import { ACCOUNT_NAV, ADMIN_NAV_ITEM } from "@/lib/content";

/** Navegación con sesión: la de la cuenta, con "Administración" antes de "Mi cuenta" si eres del equipo. */
export function useAccountNav() {
  const { user } = useSession();
  if (!user || !isAdmin(user.role)) return ACCOUNT_NAV;
  return [...ACCOUNT_NAV.slice(0, -1), ADMIN_NAV_ITEM, ACCOUNT_NAV[ACCOUNT_NAV.length - 1]];
}
