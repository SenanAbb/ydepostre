import { Reveal } from "@/components/motion/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHead } from "@/components/ui/SectionHead";
import { Shape } from "@/components/ui/Shape";
import { STEPS } from "@/lib/content";

export function ComoFunciona() {
  return (
    <Section
      id="como"
      surface="cobalt"
      edge="wave"
      labelledBy="como-title"
      scatter={{ tone: "light", count: 5, spacing: 26, seed: 9, keepClear: { x: 20, y: 0, w: 60, h: 20 }, aspect: 1.4 }}
      floaties={
        <>
          <Shape kind="elem" depth="near" tilt={-7} style={{ top: "24%", left: "3%", width: "100px", color: "var(--color-celeste)" }} dur={12} />
          <Shape kind="whisk" depth="near" tilt={9} style={{ bottom: "10%", right: "5%", width: "72px", color: "var(--color-gold)" }} dur={10} delay={-3} />
          <Shape kind="heart" depth="mid" lgOnly tilt={10} style={{ top: "9%", right: "19%", width: "46px", color: "var(--color-rosa)" }} dur={9} delay={-4} />
        </>
      }
    >
      <SectionHead
        id="como-title"
        eyebrow="Fácil y al momento"
        title={
          <>
            De la web a tu horno en <span className="script">3 pasos</span>
          </>
        }
      />
      <ol className="grid gap-4 md:grid-cols-3 md:gap-6">
        {STEPS.map((s, i) => (
          <Reveal
            as="li"
            key={s.n}
            index={i}
            className="rounded-(--radius-card) border border-white/20 bg-white/10 p-7 sm:p-8"
          >
            <span className="script block text-[2.6rem] leading-none text-gold-300" aria-hidden="true">
              {s.n}
            </span>
            <h3 className="mt-3 text-h3">{s.title}</h3>
            <p className="mt-2 text-[0.97rem] text-on-cobalt-soft">{s.text}</p>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}
