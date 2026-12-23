import type { ReactNode } from "react";

/** Estado vacío: icono, mensaje y una acción. Reutilizable en listas, compras, errores suaves… */
export function EmptyState({ icon, title, text, children }: { icon: ReactNode; title: string; text: string; children?: ReactNode }) {
  return (
    <div className="card mx-auto flex max-w-[34rem] flex-col items-center px-6 py-10 text-center sm:px-10">
      <span aria-hidden="true" className="grid size-16 place-items-center rounded-full bg-rosa-200 text-cobalt">
        {icon}
      </span>
      <h2 className="mt-5 text-h3">{title}</h2>
      <p className="mt-2 text-ink-soft">{text}</p>
      {children ? <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div> : null}
    </div>
  );
}
