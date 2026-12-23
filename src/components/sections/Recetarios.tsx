import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { Price } from "@/components/ui/Price";
import { Section } from "@/components/ui/Section";
import { SectionHead } from "@/components/ui/SectionHead";
import { Shape } from "@/components/ui/Shape";
import { Stars } from "@/components/ui/Stars";
import { RecetarioCover } from "@/components/ui/RecetarioCover";
import { PAYMENT_METHODS, type Recetario } from "@/lib/content";
import { fmtRating } from "@/lib/format";
import { getCatalog } from "@/lib/recetarios/catalog";

/** Tarjeta de recetario (reutilizable en catálogo, preview y admin). Solo el botón es un enlace (el resto no es clicable ni cambia el cursor). */
export function RecetarioCard({ r, index = 0 }: { r: Recetario; index?: number }) {
  return (
    <Reveal as="article" index={index} className="card card-lift relative flex h-full flex-col overflow-hidden">
      <div className="relative">
        <RecetarioCover r={r} sizes="(min-width: 640px) 12rem, 10rem" className="aspect-[4/3]" />
        {r.premium ? (
          <span className="absolute left-3 top-3 rounded-full bg-gold px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-cobalt-900 shadow-sm">
            Premium
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="text-h3">{r.title}</h3>
        <p className="mt-1.5 flex items-center gap-2 text-sm text-ink-soft">
          {r.rating === null ? null : <Stars value={r.rating} />}
          <span>{r.rating === null ? r.summary : `${fmtRating(r.rating)} · ${r.summary}`}</span>
        </p>
        <p className="mt-3 flex-1 text-[0.95rem] text-ink-soft">{r.blurb}</p>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-x-3 gap-y-3 border-t border-ink/10 pt-4">
          <Price usd={r.usd} oldUsd={r.oldUsd} />
          <ButtonLink
            href={`/recetarios/${r.slug}`}
            variant="sell"
            aria-label={`Ver recetario ${r.title}`}
            className="grow sm:grow-0"
          >
            Ver recetario
          </ButtonLink>
        </div>
      </div>
    </Reveal>
  );
}

export async function Recetarios() {
  const recetarios = await getCatalog();
  return (
    <Section
      id="recetarios"
      surface="rosa"
      edge="wave"
      labelledBy="recetarios-title"
      scatter={{ tone: "magenta", count: 4, spacing: 28, seed: 11, keepClear: { x: 20, y: 0, w: 60, h: 20 }, aspect: 1.2 }}
      floaties={
        <>
          <Shape kind="rosca" depth="near" tilt={-6} style={{ top: "8%", right: "4%", width: "92px", color: "var(--color-cobalt)" }} dur={11} />
          <Shape kind="elem" depth="near" tilt={8} style={{ bottom: "8%", left: "2%", width: "110px", color: "var(--color-magenta)" }} dur={13} delay={-4} />
          <Shape kind="cake" depth="far" lgOnly tilt={-9} style={{ top: "13%", left: "17%", width: "56px", color: "var(--color-gold)" }} dur={12} delay={-3} />
          <Shape kind="heart" depth="mid" lgOnly tilt={12} style={{ top: "20%", left: "81%", width: "46px", color: "var(--color-magenta)" }} dur={10} delay={-5} />
        </>
      }
    >
      <SectionHead
        id="recetarios-title"
        eyebrow="La colección"
        title={
          <>
            Recetarios para cada <span className="script">antojo</span>
          </>
        }
        lead="Entra en la vista previa y mira justo lo que te llevas antes de comprar."
      />

      {recetarios.length ? (
        <div className="snap-row" role="list" aria-label="Recetarios disponibles" tabIndex={0}>
          {recetarios.map((r, i) => (
            <div role="listitem" key={r.slug}>
              <RecetarioCard r={r} index={i} />
            </div>
          ))}
        </div>
      ) : (
        <p className="mx-auto max-w-md rounded-2xl bg-crema-50/70 p-6 text-center text-cobalt">Estamos preparando los primeros recetarios. ¡Vuelve muy pronto!</p>
      )}

      <Reveal className="mt-6 flex flex-col items-center gap-3 text-center">
        <p className="text-sm font-semibold text-cobalt">Paga como te sea más fácil</p>
        <ul className="flex flex-wrap justify-center gap-2" aria-label="Métodos de pago">
          {PAYMENT_METHODS.map((m) => (
            <li
              key={m}
              className="rounded-full border border-cobalt/25 bg-crema-50/70 px-4 py-1.5 text-sm font-medium text-cobalt"
            >
              {m}
            </li>
          ))}
        </ul>
        <ButtonLink href="/recetarios" variant="primary" size="lg" className="mt-3">
          Ver todos los recetarios
        </ButtonLink>
      </Reveal>
    </Section>
  );
}
