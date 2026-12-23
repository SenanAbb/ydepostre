import { ChefCarousel } from "@/components/sections/ChefCarousel";
import { Reveal } from "@/components/motion/Reveal";
import { Section } from "@/components/ui/Section";
import { InstagramIcon } from "@/components/ui/Icons";
import { Shape } from "@/components/ui/Shape";
import { CHEF_SLIDES, INSTAGRAM } from "@/lib/content";

export function SobreMi() {
  return (
    <Section
      id="historia"
      surface="crema"
      from="celeste"
      drip
      labelledBy="historia-title"
      scatter={{ tone: "rosa", count: 5, spacing: 26, seed: 17, aspect: 1.4 }}
      floaties={<Shape kind="elem" style={{ top: "8%", right: "4%", width: "104px", color: "var(--color-rosa)" }} dur={12} />}
    >
      <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12 lg:gap-16">
        <Reveal variant="photo" className="mx-auto w-full max-w-[28rem] md:max-w-none">
          <ChefCarousel slides={CHEF_SLIDES} />
        </Reveal>
        <Reveal>
          <span className="eyebrow">Sobre mí</span>
          <h2 id="historia-title" className="mt-3 text-h2">
            Cocino para los demás <span className="script">desde chiquita</span>
          </h2>
          <p className="mt-4 text-ink-soft">
            Para mí la repostería es tradición de familia. Crecí entre moldes y batidoras, y preparar algo dulce
            para los que quiero siempre ha sido mi forma de decir “te quiero”.
          </p>
          <p className="mt-3 text-ink-soft">
            Estos recetarios son justo eso: mis recetas de siempre, ordenadas con cariño para que las hagas en tu
            casa.
          </p>
          <p className="script mt-4 text-[1.7rem] text-magenta">— Con cariño, la pastelera</p>
          <a
            href={INSTAGRAM.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-cobalt px-5 font-semibold text-crema-50 transition-colors hover:bg-cobalt-900"
          >
            <InstagramIcon className="size-5" />
            Sígueme en Instagram <span className="sr-only">({INSTAGRAM.handle}, se abre en otra pestaña)</span>
          </a>
        </Reveal>
      </div>
    </Section>
  );
}
