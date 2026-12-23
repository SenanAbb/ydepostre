import Image from "next/image";

import { Reveal } from "@/components/motion/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHead } from "@/components/ui/SectionHead";
import { Shape } from "@/components/ui/Shape";
import { Stars } from "@/components/ui/Stars";
import { RESENAS } from "@/lib/content";

/** Reseñas de los POSTRES (no del recetario), solo texto + miniatura del postre asociado. PLACEHOLDER-PROD. */
export function Resenas() {
  return (
    <Section
      id="resenas"
      surface="celeste"
      labelledBy="resenas-title"
      className="pt-[calc(var(--section-y)+1rem)]"
      floaties={
        <>
          <Shape kind="heart" style={{ top: "10%", left: "4%", width: "70px", color: "var(--color-cobalt)" }} dur={10} />
          <Shape kind="elem" style={{ bottom: "6%", right: "3%", width: "104px", color: "var(--color-magenta)" }} dur={13} delay={-5} />
        </>
      }
    >
      <SectionHead
        id="resenas-title"
        eyebrow="Lo que dicen de mis postres"
        title={
          <>
            Probados y <span className="script">aprobados</span>
          </>
        }
        lead="Reseñas reales de quienes ya disfrutaron estos postres. Las recetas de la web son justo esas."
      />

      <div className="snap-row" role="list" aria-label="Reseñas de clientas" tabIndex={0}>
        {RESENAS.map((r, i) => (
          <div role="listitem" key={r.who}>
            <Reveal as="figure" index={i} data-placeholder className="card flex h-full flex-col p-6 sm:p-7">
              <Stars value={5} />
              <blockquote className="mt-3 flex-1 leading-relaxed text-ink">“{r.text}”</blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <span className="relative size-12 shrink-0 overflow-hidden rounded-full bg-rosa-200">
                  <Image src={r.image} alt="" fill sizes="48px" className="object-cover" />
                </span>
                <span className="leading-tight">
                  <span className="block font-semibold text-cobalt">{r.who}</span>
                  <span className="text-[0.8rem] text-ink-soft">
                    {r.dessert} · {r.date} · ✓ verificada
                  </span>
                </span>
              </figcaption>
            </Reveal>
          </div>
        ))}
      </div>
    </Section>
  );
}
