import type { ReactNode } from "react";

/** Contenedor común de cada sección de la cuenta: título + texto de apoyo + tarjeta. */
export function AccountSection({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) {
  return (
    <section aria-labelledby="account-section-title" className="card fade-in p-5 sm:p-7">
      <h2 id="account-section-title" className="text-h3 font-bold text-cobalt">
        {title}
      </h2>
      {lead ? <p className="mt-1.5 text-[0.95rem] text-ink-soft">{lead}</p> : null}
      <div className="mt-5">{children}</div>
    </section>
  );
}
