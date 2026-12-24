"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { NAV_ICONS } from "@/components/layout/navigation";
import { ChevronIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";
import { ADMIN_SECTIONS } from "@/lib/content";

import { ADMIN_WIDTH } from "./AdminShell";
import { useAdminBadges } from "./useAdminBadges";

/** La sección raíz solo coincide exacta; el resto, también sus subrutas. */
const isCurrent = (pathname: string, href: string) => (href === "/admin" ? pathname === href : pathname.startsWith(href));

const Count = ({ n, className }: { n: number; className: string }) =>
  n > 0 ? (
    <span className={cn("tnum grid min-w-5 place-items-center rounded-full px-1.5 text-[0.72rem] font-bold leading-5", className)}>
      <span className="sr-only">Pendientes: </span>
      {n > 99 ? "99+" : n}
    </span>
  ) : null;

/**
 * Barra de navegación del panel: franja cobalto propia, pegada bajo la banda de título y fija al hacer scroll. Las secciones se desplazan en horizontal en móvil. Los avisos viven en la campana de la cabecera.
 */
export function AdminNav() {
  const pathname = usePathname();
  const list = useRef<HTMLUListElement>(null);
  // Hay más secciones fuera de vista a cada lado: se avisa con un degradado en ese borde.
  const [edge, setEdge] = useState({ start: false, end: false });
  const measure = useCallback(() => {
    const el = list.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft > 4, end: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  }, []);
  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);
  const { deletions, unlocks } = useAdminBadges();
  const badges: Record<string, number> = { "/admin/solicitudes-eliminacion": deletions, "/admin/desbloqueos": unlocks };

  return (
    <nav aria-label="Administración" data-surface="cobalt-900" className="sticky top-(--header-h) z-30 border-t border-white/10 shadow-[0_6px_18px_-10px_rgb(0_0_0/0.5)]">
      <div className={`${ADMIN_WIDTH} flex items-center gap-3`}>
        <div className="relative min-w-0 flex-1">
        <ul ref={list} onScroll={measure} className="-mx-2 flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {ADMIN_SECTIONS.map((s) => {
            const Icon = NAV_ICONS[s.icon];
            const current = isCurrent(pathname, s.href);
            return (
              <li key={s.href} className="shrink-0">
                <Link
                  href={s.href}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "relative flex min-h-13 items-center gap-2 px-3.5 text-[0.95rem] font-semibold transition-colors",
                    "after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-t-full after:bg-gold-300 after:transition-opacity",
                    current ? "text-on-cobalt after:opacity-100" : "text-on-cobalt-soft after:opacity-0 [@media(hover:hover)]:hover:text-on-cobalt",
                  )}
                >
                  <Icon className="size-[1.15rem] shrink-0" />
                  {s.label}
                  <Count n={badges[s.href] ?? 0} className="bg-magenta text-white" />
                </Link>
              </li>
            );
          })}
        </ul>
          <span aria-hidden="true" className={cn("pointer-events-none absolute inset-y-0 -left-2 grid w-12 place-items-center justify-items-start bg-gradient-to-r from-cobalt-900 via-cobalt-900/80 to-transparent pl-2 transition-opacity", edge.start ? "opacity-100" : "opacity-0")}>
            <ChevronIcon className="size-5 rotate-180 text-on-cobalt" />
          </span>
          <span aria-hidden="true" className={cn("pointer-events-none absolute inset-y-0 -right-1 grid w-12 place-items-center justify-items-end bg-gradient-to-l from-cobalt-900 via-cobalt-900/80 to-transparent transition-opacity", edge.end ? "opacity-100" : "opacity-0")}>
            <ChevronIcon className="size-5 text-on-cobalt" />
          </span>
        </div>
      </div>
    </nav>
  );
}
