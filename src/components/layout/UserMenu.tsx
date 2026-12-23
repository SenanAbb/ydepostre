"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

import { useSession } from "@/components/auth/SessionProvider";

/** Avatar con menú desplegable (escritorio): perfil y cerrar sesión. Se cierra con Esc, clic fuera o al elegir. */
export function UserMenu() {
  const { user, signOut } = useSession();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!user) return null;
  const item = "flex min-h-11 w-full items-center rounded-xl px-3 text-left text-[0.95rem] font-medium text-ink [@media(hover:hover)]:hover:bg-cobalt/8";

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={menuId}
        aria-haspopup="true"
        className="flex min-h-11 items-center gap-2.5 rounded-full py-1 pl-1 pr-3 text-[0.95rem] font-semibold text-cobalt transition-colors [@media(hover:hover)]:hover:bg-cobalt/8"
      >
        <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-cobalt font-bold text-crema-50">
          {user.name.charAt(0).toUpperCase()}
        </span>
        {user.name}
      </button>
      {open ? (
        <div id={menuId} className="enter absolute right-0 top-full mt-2 w-56 rounded-2xl border border-ink/10 bg-crema-50 p-2 shadow-lift">
          <Link href="/mi-perfil" onClick={() => setOpen(false)} className={item}>
            Mi perfil
          </Link>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              signOut();
            }}
            className={item}
          >
            Cerrar sesión
          </button>
        </div>
      ) : null}
    </div>
  );
}
