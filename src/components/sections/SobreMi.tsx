import { ChefCarousel } from "@/components/sections/ChefCarousel";
import { Reveal } from "@/components/motion/Reveal";
import { Section } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { InstagramIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { Shape } from "@/components/ui/Shape";
import { CHEF_SLIDES, INSTAGRAM, POSTRES_MENU } from "@/lib/content";
import { whatsappUrl } from "@/lib/site";

export function SobreMi() {
  return (
    <Section
      id="historia"
      surface="crema"
      edge="drip"
      labelledBy="historia-title"
      scatter={{ tone: "rosa", count: 5, spacing: 26, seed: 17, aspect: 1.4 }}
      floaties={
        <>
          <Shape kind="elem" depth="near" tilt={8} style={{ top: "7%", right: "4%", width: "104px", color: "var(--color-rosa)" }} dur={12} />
          <Shape kind="cake" depth="far" lgOnly tilt={-8} style={{ bottom: "3%", left: "19%", width: "50px", color: "var(--color-cobalt)" }} dur={12} delay={-3} />
          <Shape kind="rosca" depth="mid" lgOnly tilt={10} style={{ bottom: "7%", left: "58%", width: "46px", color: "var(--color-gold)" }} dur={11} delay={-5} />
        </>
      }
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
          <p className="mt-4 text-ink-soft">
            ¿Prefieres que lo hornee yo? También hago postres por encargo en Barquisimeto. Mira el{" "}
            <a
              href={POSTRES_MENU.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-cobalt underline underline-offset-2"
            >
              menú de postres<span className="sr-only"> (se abre en otra pestaña)</span>
            </a>{" "}
            y escríbeme por WhatsApp para hacer tu pedido.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <ButtonLink href={whatsappUrl()} variant="sell" target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon className="size-5" />
              Pedir postres por WhatsApp <span className="sr-only">(se abre en otra pestaña)</span>
            </ButtonLink>
            <ButtonLink href={INSTAGRAM.url} variant="primary" target="_blank" rel="noopener noreferrer">
              <InstagramIcon className="size-5" />
              Sígueme en Instagram <span className="sr-only">({INSTAGRAM.handle}, se abre en otra pestaña)</span>
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
