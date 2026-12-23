import { ResenaCard } from "@/components/ui/ResenaCard";
import { Section } from "@/components/ui/Section";
import { SectionHead } from "@/components/ui/SectionHead";
import { RESENAS } from "@/lib/content";

/** Reseñas de los POSTRES (no del recetario), solo texto + miniatura del postre asociado. PLACEHOLDER-PROD. */
export function Resenas() {
  return (
    <Section
      id="resenas"
      surface="celeste"
      edge="drip"
      labelledBy="resenas-title"
      scatter={{ tone: "cobalt", count: 5, spacing: 26, seed: 21, keepClear: { x: 20, y: 0, w: 60, h: 20 }, aspect: 1.5 }}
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
            <ResenaCard r={r} index={i} />
          </div>
        ))}
      </div>
    </Section>
  );
}
