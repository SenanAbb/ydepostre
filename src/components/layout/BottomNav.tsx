"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";

import { useSession } from "@/components/auth/SessionProvider";
import { useConsent } from "@/components/consent/ConsentProvider";
import { isActive, NAV_ICONS } from "./navigation";
import { PendingDot } from "@/components/ui/PendingDot";
import { useStaffUnread } from "@/components/admin/useStaffUnread";
import { ADMIN_NAV_ITEM } from "@/lib/content";
import { useAccountNav } from "./useAccountNav";

const HINT_KEY = "ydp_tabbar_hint";

/**
 * Globo de una sola vez (por dispositivo) que avisa de que el menú vive en la barra inferior. Espera a que se
 * haya resuelto el aviso de cookies (que ocupa el mismo sitio) y se va solo a los 7 s o al tocarlo.
 */
function TabbarHint() {
  const { consent } = useConsent();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!consent || localStorage.getItem(HINT_KEY)) return;
    const show = setTimeout(() => setVisible(true), 900);
    return () => clearTimeout(show);
  }, [consent]);

  useEffect(() => {
    if (!visible) return;
    localStorage.setItem(HINT_KEY, "1");
    const hide = setTimeout(() => setVisible(false), 7000);
    return () => clearTimeout(hide);
  }, [visible]);

  if (!visible) return null;
  return (
    <button
      type="button"
      onClick={() => setVisible(false)}
      className="tabbar-hint enter lg:hidden"
      style={{ viewTransitionName: "tabbar-hint" }}
    >
      Tu menú está aquí abajo
    </button>
  );
}

/**
 * Barra de pestañas inferior (móvil y tablet con sesión): píldora flotante y minimalista; la pestaña activa se
 * marca con un indicador rosa que se desliza de una pestaña a otra al navegar.
 * La barra vive en el layout (no se remonta), así el indicador anima con una transición CSS.
 * Incluye un espaciador (del color del pie) para que no tape el final de la página.
 */
export function BottomNav() {
  const { user } = useSession();
  const pathname = usePathname();
  const items = useAccountNav();
  const staffUnread = useStaffUnread();
  if (!user) return null;

  const activeIndex = items.findIndex((item) => isActive(pathname, item.href));

  return (
    <>
      <div aria-hidden="true" className="h-[calc(5.25rem+env(safe-area-inset-bottom))] bg-cobalt-900 lg:hidden" />
      {/* viewTransitionName: la barra queda fuera del fundido entre páginas (si no, parpadea al navegar) */}
      <TabbarHint />
      <nav aria-label="Mi cuenta" className="tabbar lg:hidden" style={{ viewTransitionName: "tabbar" }}>
        <ul className="tabbar-list" style={{ "--n": items.length, "--idx": Math.max(activeIndex, 0) } as CSSProperties}>
          <li aria-hidden="true" className="tabbar-pill" data-visible={activeIndex >= 0 ? "" : undefined} />
          {items.map((item) => {
            const Icon = NAV_ICONS[item.icon];
            return (
              <li key={item.href} className="flex-1">
                <Link href={item.href} aria-current={isActive(pathname, item.href) ? "page" : undefined} className="tabbar-item">
                  <span className="tabbar-icon relative">
                    <Icon className="size-6" />
                    {item.href === ADMIN_NAV_ITEM.href && staffUnread > 0 ? <PendingDot className="-right-1 -top-0.5" /> : null}
                  </span>
                  <span className="tabbar-label">{item.short}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
