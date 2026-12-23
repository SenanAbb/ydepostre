import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { CheckIcon } from "@/components/ui/Icons";

/** Cabecera común de cada vista del modal (título accesible + texto de apoyo). */
export function AuthHeading({ id, title, lead }: { id: string; title: ReactNode; lead: string }) {
  return (
    <header className="pr-10">
      <h2 id={id} className="text-h3 font-bold text-cobalt">
        {title}
      </h2>
      <p className="mt-2 text-[0.95rem] text-ink-soft">{lead}</p>
    </header>
  );
}

/** Estado de éxito común (sesión iniciada, cuenta creada, correo enviado). */
export function AuthSuccess({ id, title, text, onClose }: { id: string; title: string; text: string; onClose: () => void }) {
  return (
    <div role="status" className="enter pt-2 text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-gold-300 text-cobalt-900">
        <CheckIcon className="size-7" />
      </span>
      <h2 id={id} className="mt-4 text-h3 font-bold text-cobalt">
        {title}
      </h2>
      <p className="mx-auto mt-2 max-w-[32ch] text-[0.95rem] text-ink-soft">{text}</p>
      <Button variant="primary" size="lg" className="mt-6 w-full" onClick={onClose}>
        Seguir explorando
      </Button>
    </div>
  );
}

/** Enlace-botón para cambiar de vista dentro del modal. */
export function SwitchLink({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-11 px-1 font-semibold text-cobalt underline underline-offset-2 [@media(hover:hover)]:hover:text-cobalt-700"
    >
      {children}
    </button>
  );
}
