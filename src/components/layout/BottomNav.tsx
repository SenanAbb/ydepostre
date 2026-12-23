"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CSSProperties } from "react";

import { useSession } from "@/components/auth/SessionProvider";
import { ACCOUNT_NAV } from "@/lib/content";

import { isActive, NAV_ICONS } from "./navigation";

/**
 * Barra de pestañas inferior (móvil y tablet con sesión): píldora flotante y minimalista; la pestaña activa se
 * marca con un indicador rosa que se desliza de una pestaña a otra al navegar.
 * La barra vive en el layout (no se remonta), así el indicador anima con una transición CSS.
 * Incluye un espaciador (del color del pie) para que no tape el final de la página.
 */
export function BottomNav() {
  const { user } = useSession();
  const pathname = usePathname();
  if (!user) return null;

  const activeIndex = ACCOUNT_NAV.findIndex((item) => isActive(pathname, item.href));

  return (
    <>
      <div aria-hidden="true" className="h-[calc(5.25rem+env(safe-area-inset-bottom))] bg-cobalt-900 lg:hidden" />
      <div aria-hidden="true" className="tabbar-shadow lg:hidden" />
      {/* viewTransitionName: la barra queda fuera del fundido entre páginas (si no, parpadea al navegar) */}
      <nav aria-label="Mi cuenta" className="tabbar lg:hidden" style={{ viewTransitionName: "tabbar" }}>
        <ul className="tabbar-list" style={{ "--n": ACCOUNT_NAV.length, "--idx": Math.max(activeIndex, 0) } as CSSProperties}>
          <li aria-hidden="true" className="tabbar-pill" data-visible={activeIndex >= 0 ? "" : undefined} />
          {ACCOUNT_NAV.map((item) => {
            const Icon = NAV_ICONS[item.icon];
            return (
              <li key={item.href} className="flex-1">
                <Link href={item.href} aria-current={isActive(pathname, item.href) ? "page" : undefined} className="tabbar-item">
                  <span className="tabbar-icon">
                    <Icon className="size-6" />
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
