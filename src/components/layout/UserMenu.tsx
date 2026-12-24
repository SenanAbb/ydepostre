"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

import { useSession } from "@/components/auth/SessionProvider";
import { isAdmin } from "@/lib/auth/roles";
import { cn } from "@/lib/cn";
import { PendingDot } from "@/components/ui/PendingDot";
import { useStaffUnread } from "@/components/admin/useStaffUnread";
import { ADMIN_NAV_ITEM } from "@/lib/content";

/**
 * Avatar con menú desplegable: cuenta y cerrar sesión. Se cierra con Esc, clic
 * fuera o al elegir. `compact` (móvil y tableta) deja solo el avatar y añade los accesos a Catálogo y Mis recetarios,
 * que en escritorio ya están en la barra superior.
 */
export function UserMenu({ compact = false }: { compact?: boolean }) {
  const { user, signOut } = useSession();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const staffUnread = useStaffUnread();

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
        aria-label={compact ? "Menú de mi cuenta" : undefined}
        className={cn(
          "flex min-h-11 items-center gap-2.5 rounded-full py-1 pl-1 text-[0.95rem] font-semibold text-cobalt transition-colors [@media(hover:hover)]:hover:bg-cobalt/8",
          compact ? "pr-1" : "pr-3",
        )}
      >
        <span aria-hidden="true" className="relative grid size-9 place-items-center rounded-full bg-cobalt font-bold text-crema-50">
          {user.name.charAt(0).toUpperCase()}
          {compact && staffUnread > 0 && !open ? <PendingDot className="-right-0.5 -top-0.5" /> : null}
        </span>
        {compact ? null : user.name}
      </button>
      {open ? (
        <div id={menuId} className="enter absolute right-0 top-full mt-2 w-56 rounded-2xl border border-ink/10 bg-crema-50 p-2 shadow-lift">
          {compact ? (
            <>
              <Link href="/recetarios" onClick={() => setOpen(false)} className={item}>
                Catálogo
              </Link>
              <Link href="/mis-recetarios" onClick={() => setOpen(false)} className={item}>
                Mis recetarios
              </Link>
            </>
          ) : null}
          {compact && isAdmin(user.role) ? (
            <Link href={ADMIN_NAV_ITEM.href} onClick={() => setOpen(false)} className={item}>
              Administración
              {staffUnread > 0 ? <span aria-hidden="true" className="ml-2 size-2.5 rounded-full bg-magenta" /> : null}
            </Link>
          ) : null}
          <Link href="/mi-cuenta" onClick={() => setOpen(false)} className={item}>
            Mi cuenta
          </Link>
          <hr aria-hidden="true" className="my-1 border-ink/10" />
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
