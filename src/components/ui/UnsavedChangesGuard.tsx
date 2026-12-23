"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { ConfirmDialog } from "./ConfirmDialog";

type Leaving = { kind: "link"; href: string } | { kind: "back" };

/**
 * Avisa antes de abandonar un formulario con cambios sin guardar. Cubre las tres salidas:
 * - recargar, cerrar la pestaña o ir a otra web (aviso nativo del navegador: no admite texto propio);
 * - enlaces internos (el router de Next no tiene eventos de navegación, así que se interceptan los clics);
 * - botón «atrás» (se añade una entrada de historial centinela que absorbe el primer «atrás»).
 * Colocar dentro del formulario o su editor, con `dirty` = hay cambios sin guardar.
 */
export function UnsavedChangesGuard({ dirty }: { dirty: boolean }) {
  const router = useRouter();
  const [leaving, setLeaving] = useState<Leaving | null>(null);
  const bypass = useRef(false); // el usuario ya confirmó: no volver a preguntar

  useEffect(() => {
    if (!dirty) return;

    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!bypass.current) e.preventDefault();
    };

    const onClick = (e: MouseEvent) => {
      if (bypass.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return; // otra web: lo cubre beforeunload
      if (url.pathname === location.pathname && url.search === location.search) return; // ancla en la misma página
      e.preventDefault();
      e.stopPropagation();
      setLeaving({ kind: "link", href: url.pathname + url.search + url.hash });
    };

    // «Atrás» sin salir de la URL: la entrada centinela se consume y se pregunta.
    history.pushState(history.state, "", location.href);
    const onPopState = () => {
      if (bypass.current) return;
      history.pushState(history.state, "", location.href); // se repone para seguir protegiendo si cancela
      setLeaving({ kind: "back" });
    };

    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
    };
  }, [dirty]);

  function confirm() {
    if (!leaving) return;
    bypass.current = true;
    if (leaving.kind === "link") router.push(leaving.href);
    else history.go(-2); // la centinela repuesta + la entrada actual
    setLeaving(null);
  }

  return (
    <ConfirmDialog open={leaving !== null} title="¿Salir sin guardar?" confirmLabel="Salir sin guardar" tone="sell" onConfirm={confirm} onCancel={() => setLeaving(null)}>
      Tienes cambios sin guardar. Si sales ahora, se perderán.
    </ConfirmDialog>
  );
}
