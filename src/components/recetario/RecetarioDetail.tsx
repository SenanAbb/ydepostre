import Link from "next/link";

import { ChevronIcon } from "@/components/ui/Icons";
import { Reveal } from "@/components/motion/Reveal";
import { RecetarioCard } from "@/components/sections/Recetarios";
import { RecetarioCover } from "@/components/ui/RecetarioCover";
import { Wave } from "@/components/ui/Wave";
import { ResenaCard } from "@/components/ui/ResenaCard";
import { Stars } from "@/components/ui/Stars";
import type { Recetario, Resena } from "@/lib/content";
import { fmtRating } from "@/lib/format";

import { Inside } from "./Inside";
import { PageDecor } from "@/components/ui/PageDecor";
import { PagesSection } from "./PageStrip";
import { RecetarioAccess } from "./RecetarioAccess";

/**
 * Cuerpo de la ficha de un recetario. Lo comparten la página pública y la vista previa del borrador del panel,
 * para que lo que se revisa antes de publicar sea exactamente lo que se verá. En vista previa la compra no funciona.
 */
export function RecetarioDetail({ r, reviews, others, preview = false }: { r: Recetario; reviews: Resena[]; others: Recetario[]; preview?: boolean }) {
  return (
  <main id="contenido" data-surface="crema" className="relative pb-28 pt-[calc(var(--header-h)+2rem)] lg:pb-20 lg:pt-[calc(var(--header-h)+3.5rem)]">
    <PageDecor seed={53} />
    <div className="wrap">
      {preview ? null : (
        <Link
          href="/recetarios"
          className="mb-5 -ml-2 inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-sm font-semibold text-cobalt hover:underline"
        >
          <ChevronIcon className="size-4 rotate-180" />
          Ver todos los recetarios
        </Link>
      )}
      <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-x-12 lg:gap-y-0">
        <div className="enter relative overflow-hidden rounded-3xl shadow-[var(--shadow-card)]">
          <RecetarioCover r={r} sizes="(min-width: 1024px) 16rem, 12rem" className="aspect-[4/3]" />
          {r.premium ? (
            <span className="absolute left-4 top-4 rounded-full bg-gold px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-cobalt-900 shadow-sm">
              Premium
            </span>
          ) : null}
        </div>

        {/* A la derecha en escritorio y fijo mientras se baja; en móvil sigue a la imagen. */}
        <aside className="enter min-w-0 space-y-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:self-start">
          <header>
            <span className="eyebrow">Recetario</span>
            <h1 className="mt-3 text-h2">{r.title}</h1>
            {r.rating === null ? null : (
              <p className="mt-3 flex items-center gap-2 text-sm text-ink-soft">
                <Stars value={r.rating} />
                <span>{fmtRating(r.rating)} de valoración</span>
              </p>
            )}
            <p className="lead mt-3">{r.blurb}</p>
          </header>

          <dl className="grid grid-cols-3 gap-3 text-center">
            {r.highlights.map((h) => (
              <div key={h.label} className="rounded-2xl bg-rosa-200/60 px-2 py-3">
                <dd className="text-xl font-bold text-cobalt">{h.value}</dd>
                <dt className="text-xs text-ink-soft">{h.label}</dt>
              </div>
            ))}
          </dl>

          <RecetarioAccess r={r} preview={preview} />
          <p className="text-xs text-ink-soft">
            El contenido de un recetario publicado no cambia. Si lo mejoro, sale como versión nueva.
          </p>
        </aside>

        <div className="min-w-0 lg:col-start-1 lg:row-start-2">
          <section aria-labelledby="dentro-title" className="mt-12 lg:mt-10">
            <Reveal>
              <h2 id="dentro-title" className="mb-6 text-h3">
                Qué hay <span className="script">dentro</span>
              </h2>
            </Reveal>
            <Inside r={r} />
          </section>
          <PagesSection r={r} />
        </div>
      </div>

      {reviews.length ? (
        <section aria-labelledby="resenas-recetario-title" className="mt-14 md:mt-20">
          <Reveal>
            <h2 id="resenas-recetario-title" className="text-h3">
              Probado y <span className="script">aprobado</span>
            </h2>
            <p className="mt-2 text-ink-soft">Reseñas de quienes ya disfrutaron estos postres.</p>
          </Reveal>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((x, i) => (
              <ResenaCard key={x.who} r={x} index={i} />
            ))}
          </div>
        </section>
      ) : null}

      {others.length ? (
      <section aria-labelledby="otros-title" className="mt-14 md:mt-20">
        <Reveal>
          <h2 id="otros-title" className="text-h3">
            Otros <span className="script">recetarios</span>
          </h2>
        </Reveal>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((x, i) => (
            <RecetarioCard key={x.slug} r={x} index={i} />
          ))}
        </div>
      </section>
      ) : null}
    </div>
    <Wave />
  </main>
  );
}
