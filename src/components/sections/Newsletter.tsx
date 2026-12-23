import { Reveal } from "@/components/motion/Reveal";
import { NewsletterForm } from "@/components/sections/NewsletterForm";
import { Section } from "@/components/ui/Section";
import { Shape } from "@/components/ui/Shape";

export function Newsletter() {
  return (
    <Section
      id="news"
      surface="cobalt"
      edge="wave"
      labelledBy="news-title"
      className="pb-2"
      scatter={{ tone: "light", count: 4, spacing: 28, seed: 29, keepClear: { x: 20, y: 0, w: 60, h: 20 }, aspect: 1.8 }}
      floaties={
        <>
          <Shape kind="elem" style={{ top: "14%", left: "5%", width: "96px", color: "var(--color-celeste)" }} dur={12} />
          <Shape kind="heart" style={{ bottom: "14%", right: "7%", width: "72px", color: "var(--color-gold)" }} dur={10} delay={-4} />
        </>
      }
    >
      <Reveal className="mx-auto max-w-[34rem] text-center">
        <span className="eyebrow">Novedades</span>
        <h2 id="news-title" className="mt-3 text-h2">
          Entérate de cada <span className="script">recetario nuevo</span>
        </h2>
        <p className="lead mt-3">
          Te aviso por email cuando publique un recetario nuevo o tenga alguna novedad. Sin spam, lo prometo.
        </p>
        <NewsletterForm />
      </Reveal>
    </Section>
  );
}
