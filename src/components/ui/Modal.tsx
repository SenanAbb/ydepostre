"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/cn";

import { CloseIcon } from "./Icons";

type Props = {
  open: boolean;
  onClose: () => void;
  /** id del título (h2) del contenido: da nombre accesible al diálogo. */
  labelledBy: string;
  children: ReactNode;
  className?: string;
};

/**
 * Modal reutilizable sobre <dialog> nativo: foco atrapado, Esc, retorno de foco e inerte
 * del resto de la página gratis. Escritorio: tarjeta centrada. Móvil: hoja que sube desde abajo.
 * Se cierra con la X, con Esc o pulsando fuera (no si se arrastra una selección hasta fuera).
 * El contenido pone su propio título con el id de `labelledBy`.
 */
export function Modal({ open, onClose, labelledBy, children, className }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const pressedOnBackdrop = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby={labelledBy}
      onClose={onClose}
      onMouseDown={(e) => {
        pressedOnBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (pressedOnBackdrop.current && e.target === e.currentTarget) onClose();
      }}
    >
      <div className={cn("modal-card", className)}>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute right-2 top-2 z-10 grid size-11 place-items-center rounded-full text-cobalt transition-colors active:bg-cobalt/10 [@media(hover:hover)]:hover:bg-cobalt/10"
        >
          <CloseIcon className="size-6" />
        </button>
        <div className="modal-body">{children}</div>
      </div>
    </dialog>
  );
}
