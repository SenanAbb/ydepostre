import Image from "next/image";
import type { ReactNode } from "react";

import type { AdminRecetario } from "@/lib/recetarios/dto";

import { usd } from "./status";

type Version = NonNullable<AdminRecetario["published"]>;

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="grid gap-1 border-t border-ink/10 py-3 first:border-0 first:pt-0 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-4">
    <dt className="text-xs font-bold uppercase tracking-wider text-ink-soft sm:pt-0.5">{label}</dt>
    <dd className="min-w-0 text-[0.95rem] text-ink">{children}</dd>
  </div>
);

const List = ({ items }: { items: string[] }) =>
  items.length ? (
    <ul className="grid gap-1">
      {items.map((i) => (
        <li key={i} className="flex gap-2">
          <span aria-hidden="true" className="text-magenta">•</span>
          {i}
        </li>
      ))}
    </ul>
  ) : (
    <span className="text-ink-soft">—</span>
  );

/** Detalle de solo lectura de la versión publicada: todo lo que se ve en la web y los datos del PDF. No se puede editar (versión nueva para cambiar algo). */
export function PublishedDetails({ v }: { v: Version }) {
  const c = v.content;
  const seal = v.heroUrl ?? v.autoHeroUrl ?? v.coverUrl;
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-start gap-5">
        {v.coverUrl ? <Image src={v.coverUrl} alt={`Portada de ${c.title}`} width={120} height={170} unoptimized className="h-44 w-auto rounded-lg border border-ink/10 shadow-card" /> : null}
        {seal ? (
          <div className="grid gap-1.5 text-xs text-ink-soft">
            <span className="relative size-24 overflow-hidden rounded-full border-4 border-crema-50 shadow-card">
              <Image src={seal} alt="Sello del postre" fill unoptimized className="object-cover" />
            </span>
            {v.heroUrl ? "Sello: foto propia" : v.autoHeroUrl ? "Sello: del PDF" : "Sello: portada"}
          </div>
        ) : null}
      </div>

      <dl>
        <Row label="Título">{c.title}</Row>
        <Row label="Resumen">{c.summary || "—"}</Row>
        <Row label="Descripción">{c.blurb || "—"}</Row>
        <Row label="Precio">
          {usd(c.usd)}
          {c.oldUsd !== null ? <span className="ml-2 text-ink-soft line-through">{usd(c.oldUsd)}</span> : null}
          {c.premium ? <span className="ml-3 rounded-full bg-gold px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-cobalt-900">Premium</span> : null}
        </Row>
        <Row label="Cifras destacadas">
          {c.highlights.length ? (
            <ul className="flex flex-wrap gap-2">
              {c.highlights.map((h) => (
                <li key={h.label} className="rounded-2xl bg-rosa-200/60 px-3 py-1.5 text-center">
                  <strong className="block text-cobalt">{h.value}</strong>
                  <span className="text-xs text-ink-soft">{h.label}</span>
                </li>
              ))}
            </ul>
          ) : (
            "—"
          )}
        </Row>
        <Row label="Qué hay dentro">
          {c.inside.length ? (
            <div className="grid gap-3">
              {c.inside.map((g) => (
                <div key={g.label}>
                  <p className="mb-1 font-semibold text-cobalt">{g.label}</p>
                  <List items={g.items} />
                </div>
              ))}
            </div>
          ) : (
            "—"
          )}
        </Row>
        <Row label="Qué incluye el PDF"><List items={c.includes} /></Row>
        <Row label="Postres con reseñas"><List items={c.reviewed} /></Row>
        <Row label="El PDF">
          {v.pageCount ?? "—"} páginas · {v.pdfMB ?? "—"} MB · {v.samplePages} de muestra (el resto, bloqueadas y desenfocadas)
        </Row>
        <Row label="Publicado">
          {v.publishedAt ? new Date(v.publishedAt).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" }) : "—"} · versión {v.version}
        </Row>
      </dl>
    </div>
  );
}
