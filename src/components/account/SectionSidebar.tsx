"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

import { useSession } from "@/components/auth/SessionProvider";
import { NAV_ICONS } from "@/components/layout/navigation";
import { cn } from "@/lib/cn";

type Section = { href: string; label: string; icon: string };

/** La sección raíz solo coincide exacta; el resto, también sus subrutas. */
const isCurrent = (pathname: string, href: string, root: string) => (href === root ? pathname === href : pathname.startsWith(href));

export const sidebarItem =
  "flex min-h-11 shrink-0 items-center gap-2.5 rounded-full px-4 py-2 text-[0.95rem] font-semibold transition-colors lg:w-full";

/**
 * Menú lateral de una zona privada (cuenta o administración). En escritorio: barra lateral fija con tarjeta. En móvil y tableta: fila de pestañas que
 * se desplaza en horizontal (la sección activa se mantiene a la vista).
 */
export function SectionSidebar({
  label,
  sections,
  extra,
  danger,
}: {
  label: string;
  sections: readonly Section[];
  /** Enlaces secundarios tras las secciones. */
  extra?: ReactNode;
  /** Sección destructiva: la última, en rojo y tras un separador. */
  danger?: Section;
}) {
  const root = sections[0].href;
  const pathname = usePathname();
  const { user, signOut } = useSession();
  const list = useRef<HTMLDivElement>(null);

  // En móvil la sección activa puede quedar fuera de la fila desplazable: se centra al entrar y al cambiar.
  useEffect(() => {
    list.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [pathname]);

  return (
    <nav aria-label={label} className="sticky top-[calc(var(--header-h)+0.5rem)] z-20 self-start lg:top-[calc(var(--header-h)+1.5rem)]">
      <div ref={list} className="card -mx-1 flex gap-1 overflow-x-auto p-1.5 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:overflow-visible lg:p-3 [&::-webkit-scrollbar]:hidden">
        {user ? (
          <div className="hidden items-center gap-3 px-3 pb-3 pt-2 lg:flex">
            <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-cobalt text-lg font-bold text-crema-50">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-bold text-cobalt">{user.name}</span>
              <span className="block truncate text-xs text-ink-soft">{user.email}</span>
            </span>
          </div>
        ) : null}

        {sections.map((s) => {
          const Icon = NAV_ICONS[s.icon];
          const current = isCurrent(pathname, s.href, root);
          return (
            <Link
              key={s.href}
              href={s.href}
              aria-current={current ? "page" : undefined}
              className={cn(sidebarItem, current ? "bg-cobalt text-crema-50" : "text-cobalt [@media(hover:hover)]:hover:bg-cobalt/8")}
            >
              <Icon className="size-5 shrink-0" />
              {s.label}
            </Link>
          );
        })}

        {extra}
        <button type="button" onClick={signOut} className={cn(sidebarItem, "hidden text-ink-soft [@media(hover:hover)]:hover:bg-cobalt/8 lg:flex")}>
          Cerrar sesión
        </button>
        {danger ? (
          <>
            <hr aria-hidden="true" className="mx-1 my-1.5 w-px shrink-0 self-stretch border-0 bg-ink/15 lg:mx-0 lg:my-2 lg:h-px lg:w-auto lg:self-auto" />
            <Link
              href={danger.href}
              aria-current={pathname.startsWith(danger.href) ? "page" : undefined}
              className={cn(sidebarItem, pathname.startsWith(danger.href) ? "bg-magenta text-white" : "text-magenta [@media(hover:hover)]:hover:bg-magenta/10")}
            >
              {(() => {
                const Icon = NAV_ICONS[danger.icon];
                return <Icon className="size-5 shrink-0" />;
              })()}
              {danger.label}
            </Link>
          </>
        ) : null}
      </div>
    </nav>
  );
}
