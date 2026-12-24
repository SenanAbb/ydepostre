"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { useSession } from "@/components/auth/SessionProvider";
import { isAdmin } from "@/lib/auth/roles";
import { cn } from "@/lib/cn";

import { NotificationList, type Audience } from "./NotificationList";
import { useNotificationCounts } from "./useNotificationCounts";

const tab = "relative inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-full px-5 text-[0.95rem] font-semibold transition-colors sm:flex-none";

/**
 * Centro de notificaciones ÚNICO (Mi cuenta → Notificaciones). Separa los avisos por rol: «Para mí» (los de cualquier usuario: pagos,
 * desbloqueos, accesos) y, solo para el equipo, «Equipo» (solicitudes, compras, eliminaciones, sistema). `?tab=equipo` abre esa pestaña.
 */
export function NotificationCenter() {
  const { user } = useSession();
  const staff = !!user && isAdmin(user.role);
  const wantsTeam = useSearchParams().get("tab") === "equipo";
  const [chosen, setChosen] = useState<Audience | null>(null);
  const active: Audience = staff && (chosen ?? (wantsTeam ? "staff" : "user")) === "staff" ? "staff" : "user";
  const { mine, team } = useNotificationCounts();

  const tabs: { key: Audience; label: string; count: number }[] = [{ key: "user", label: "Para mí", count: mine }, ...(staff ? [{ key: "staff" as const, label: "Equipo", count: team }] : [])];

  return (
    <div>
      {staff ? (
        <div role="tablist" aria-label="Tipo de avisos" className="mb-5 flex w-full gap-1 rounded-full border border-ink/12 bg-crema-50 p-1 sm:inline-flex sm:w-auto">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              id={`notif-tab-${t.key}`}
              aria-selected={active === t.key}
              aria-controls="notif-panel"
              onClick={() => setChosen(t.key)}
              className={cn(tab, active === t.key ? "bg-cobalt text-crema-50" : "text-ink-soft [@media(hover:hover)]:hover:bg-cobalt/8 [@media(hover:hover)]:hover:text-cobalt")}
            >
              {t.label}
              {t.count > 0 ? <span className="tnum grid min-w-5 place-items-center rounded-full bg-magenta px-1.5 text-[0.72rem] font-bold leading-5 text-white">{t.count}</span> : null}
            </button>
          ))}
        </div>
      ) : null}
      <div id="notif-panel" role={staff ? "tabpanel" : undefined} aria-labelledby={staff ? `notif-tab-${active}` : undefined}>
        <NotificationList key={active} audience={active} />
      </div>
    </div>
  );
}
