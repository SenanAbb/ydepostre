"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import logo from "@/assets/brand/logotipo-horizontal.svg";
import { ButtonLink } from "@/components/ui/Button";
import { CloseIcon, MenuIcon } from "@/components/ui/Icons";
import { NAV } from "@/lib/content";

const NAV_IDS: readonly string[] = NAV.map((n) => n.id);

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

  const openMenu = () => {
    dialogRef.current?.showModal();
    setOpen(true);
  };
  const closeMenu = () => dialogRef.current?.close();

  return (
    <header
      data-surface="crema"
      data-scrolled={scrolled ? "" : undefined}
      className="site-header fixed inset-x-0 top-0 z-50"
      style={{ viewTransitionName: "site-header" }}
    >
      <div className="wrap flex h-(--header-h) items-center justify-between gap-6">
        <Link href="/" aria-label="¿Y de Postre? — inicio" className="flex min-h-11 shrink-0 items-center">
          <Image src={logo} alt="" priority className="h-9 w-auto lg:h-10" />
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-7 lg:flex">
          {NAV.map((item) => (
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

        <div className="hidden items-center gap-3 lg:flex">
          <ButtonLink href="/login" variant="ghost" className="min-h-11 px-5 py-2 text-[0.95rem]">
            Entrar
          </ButtonLink>
          <ButtonLink href="/#recetarios" variant="sell" className="min-h-11 px-5 py-2 text-[0.95rem]">
            Ver recetarios
          </ButtonLink>
        </div>

        <button
          type="button"
          onClick={openMenu}
          aria-label="Abrir menú"
          aria-expanded={open}
          aria-controls="menu-movil"
          className="grid size-11 place-items-center rounded-full text-cobalt transition-colors active:bg-cobalt/10 lg:hidden"
        >
          <MenuIcon className="size-7" />
        </button>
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
            <Image src={logo} alt="¿Y de Postre?" className="h-9 w-auto" />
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
            <ButtonLink href="/#recetarios" variant="sell" size="lg" onClick={closeMenu}>
              Ver recetarios
            </ButtonLink>
            <ButtonLink href="/login" variant="ghost" size="lg">
              Entrar
            </ButtonLink>
          </div>
        </div>
      </dialog>
    </header>
  );
}
