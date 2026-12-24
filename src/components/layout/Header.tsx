"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import logo from "@/assets/brand/logotipo-horizontal.svg";
import { useAuthModal } from "@/components/auth/AuthModal";
import { useSession } from "@/components/auth/SessionProvider";
import { Button } from "@/components/ui/Button";
import { CloseIcon, MenuIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";
import { NAV } from "@/lib/content";

import { isActive } from "./navigation";
import { useStaffUnread } from "@/components/admin/useStaffUnread";
import { ADMIN_NAV_ITEM } from "@/lib/content";
import { useAccountNav } from "./useAccountNav";
import { UserMenu } from "./UserMenu";
import { isAdmin } from "@/lib/auth/roles";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { WhatsAppHelp } from "./WhatsAppHelp";

const NAV_IDS: readonly string[] = NAV.map((n) => n.id);
/** Barra de escritorio: lo esencial. "Novedades" (newsletter) queda en el menú móvil y en el pie para no saturarla. */
const BAR_NAV = NAV.filter((n) => n.id !== "news");

/**
 * Cabecera fija. Escritorio: enlaces + acciones. Móvil/tablet: logo + botón de menú
 * que abre un <dialog> a pantalla completa (foco atrapado, Esc y retorno de foco nativos).
 * - Estado "scrolled" y sección activa con IntersectionObserver (sin listeners de scroll).
 * - viewTransitionName aísla la cabecera de las transiciones entre páginas.
 */
export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { openAuth } = useAuthModal();
  const { user, ready } = useSession();
  const accountNav = useAccountNav();
  const staffUnread = useStaffUnread();
  // El equipo no necesita el atajo a WhatsApp (es para las dudas de quien compra). Hasta conocer la sesión se reserva el hueco sin pintarlo.
  const help = !(user && isAdmin(user.role));
  const pathname = usePathname();

  useEffect(() => {
    const sentinel = document.getElementById("top-sentinel");
    if (!sentinel) return;
    const io = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    io.observe(sentinel);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>("main section[id]");
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(NAV_IDS.includes(entry.target.id) ? entry.target.id : null);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  /** El logo lleva al principio: si ya estamos en la portada, sube suave y limpia el ancla de la URL. */
  const goTop = (e: React.MouseEvent) => {
    if (pathname !== "/") return;
    e.preventDefault();
    window.history.replaceState(null, "", "/");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openMenu = () => {
    dialogRef.current?.showModal();
    setOpen(true);
  };
  const closeMenu = () => dialogRef.current?.close();
  const openAuthFromMenu = (view: "login" | "register") => {
    closeMenu();
    openAuth(view);
  };

  return (
    <header
      data-surface="crema"
      data-scrolled={scrolled ? "" : undefined}
      className="site-header fixed inset-x-0 top-0 z-50"
      style={{ viewTransitionName: "site-header" }}
    >
      <div className="wrap flex h-(--header-h) items-center justify-between gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <Link href="/" aria-label="¿Y de Postre? — inicio" className="flex min-h-11 shrink-0 items-center lg:justify-self-start" onClick={goTop}>
          <Image src={logo} alt="" priority className="h-9 w-auto lg:h-10 dark:brightness-0 dark:invert" />
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-5 whitespace-nowrap lg:flex xl:gap-7">
          {user
            ? accountNav.filter((item) => item.top).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="nav-link"
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                >
                  {item.label}
                  {item.href === ADMIN_NAV_ITEM.href && staffUnread > 0 ? (
                    <span className="tnum ml-2 inline-grid min-w-5 place-items-center rounded-full bg-magenta px-1.5 align-[0.1em] text-[0.72rem] font-bold leading-5 text-white">
                      <span className="sr-only">Avisos pendientes: </span>
                      {staffUnread > 99 ? "99+" : staffUnread}
                    </span>
                  ) : null}
                </Link>
              ))
            : BAR_NAV.map((item) => (
                <a
                  key={item.id}
                  href={`/#${item.id}`}
                  className="nav-link"
                  aria-current={active === item.id ? "true" : undefined}
                >
                  {item.label}
                </a>
              ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex lg:justify-self-end">
          {help ? <WhatsAppHelp className={cn(!ready && "invisible")} /> : null}
          <div className={cn("flex items-center gap-3", !ready && "invisible")}>
            {user ? (
              <>
                <NotificationBell />
                <UserMenu />
              </>
            ) : (
              <Button variant="sell" className="min-h-11 px-6 py-2 text-[0.95rem]" onClick={() => openAuth("login")}>
                Entrar
              </Button>
            )}
          </div>
        </div>

        {/* Móvil/tablet. Con sesión: avatar con menú (cuenta, catálogo, recetarios y cerrar sesión). Sin sesión: "Entrar" siempre a la vista + menú */}
        <div className="flex items-center gap-1 lg:hidden">
          {help ? <WhatsAppHelp className={cn("mr-1", !ready && "invisible")} /> : null}
          <div className={cn("flex items-center gap-1", !ready && "invisible")}>
          {user ? (
            <>
              <NotificationBell />
              <UserMenu compact />
            </>
          ) : (
            <>
              <Button variant="primary" className="min-h-11 px-5 py-2 text-[0.95rem]" onClick={() => openAuth("login")}>
                Entrar
              </Button>
              <button
                type="button"
                onClick={openMenu}
                aria-label="Abrir menú"
                aria-expanded={open}
                aria-controls="menu-movil"
                className="grid size-11 place-items-center rounded-full text-cobalt transition-colors active:bg-cobalt/10"
              >
                <MenuIcon className="size-7" />
              </button>
            </>
          )}
          </div>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        id="menu-movil"
        className="mobile-menu"
        aria-label="Menú principal"
        onClose={() => setOpen(false)}
      >
        <div className="wrap flex h-full flex-col pb-8">
          <div className="flex h-(--header-h) items-center justify-between">
            <Image src={logo} alt="¿Y de Postre?" className="h-9 w-auto dark:brightness-0 dark:invert" />
            <button
              type="button"
              onClick={closeMenu}
              aria-label="Cerrar menú"
              className="grid size-11 place-items-center rounded-full text-cobalt active:bg-cobalt/10"
            >
              <CloseIcon className="size-7" />
            </button>
          </div>

          <nav aria-label="Menú móvil" className="mt-6 flex-1">
            <ul className="space-y-1">
              {NAV.map((item, i) => (
                <li key={item.id} className="menu-item" style={{ "--i": i } as React.CSSProperties}>
                  <a
                    href={`/#${item.id}`}
                    onClick={closeMenu}
                    className="flex min-h-14 items-center border-b border-ink/10 text-[1.55rem] font-semibold text-cobalt"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="menu-item grid gap-3" style={{ "--i": NAV.length } as React.CSSProperties}>
            <Button variant="sell" size="lg" onClick={() => openAuthFromMenu("register")}>
              Crear cuenta
            </Button>
            <Button variant="ghost" size="lg" onClick={() => openAuthFromMenu("login")}>
              Entrar
            </Button>
          </div>
        </div>
      </dialog>
    </header>
  );
}
