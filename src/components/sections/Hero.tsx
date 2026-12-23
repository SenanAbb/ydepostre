import Image from "next/image";

import logo from "@/assets/brand/logotipo-horizontal.svg";
import { ButtonLink } from "@/components/ui/Button";
import { CheckIcon } from "@/components/ui/Icons";
import { Section } from "@/components/ui/Section";
import { Shape } from "@/components/ui/Shape";
import { STATS } from "@/lib/content";

import { HeroShowcase } from "./HeroShowcase";

export function Hero() {
  return (
    <Section
      id="inicio"
      surface="crema"
      edge="drip"
      className="overflow-x-clip pt-[calc(var(--header-h)+1rem)] pb-10 lg:pt-[calc(var(--header-h)+2.5rem)]"
      scatter={{ tone: "rosa", count: 6, spacing: 24, seed: 3, aspect: 1.5 }}
      floaties={
        <>
          <Shape kind="whisk" depth="near" tilt={-8} style={{ top: "16%", left: "4%", width: "64px", color: "var(--color-gold)" }} dur={10} />
          <Shape kind="elem" depth="near" tilt={6} style={{ bottom: "24%", left: "1%", width: "104px", color: "var(--color-rosa)" }} dur={12} delay={-3} />
          <Shape kind="heart" depth="near" tilt={10} style={{ top: "11%", right: "3%", width: "60px", color: "var(--color-magenta)" }} dur={9} delay={-5} />
          <Shape kind="rosca" depth="far" lgOnly tilt={-12} style={{ top: "78%", left: "47%", width: "52px", color: "var(--color-gold)" }} dur={13} delay={-2} />
          <Shape kind="cake" depth="mid" lgOnly tilt={7} style={{ top: "69%", left: "80%", width: "58px", color: "var(--color-cobalt)" }} dur={11} delay={-6} />
        </>
      }
    >
      <div className="grid items-center gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
        {/* Texto (primero en el DOM para lectores de pantalla; en móvil la foto se muestra antes) */}
        <div className="text-center lg:text-left">
          <span className="eyebrow enter relative -top-3 justify-center lg:justify-start" style={{ "--d": "60ms" } as React.CSSProperties}>
            Repostería artesanal
          </span>

          <h1 className="mt-6">
            <span className="relative mx-auto block w-[min(100%,34rem)] lg:mx-0 lg:w-[min(100%,37rem)]">
              {/* Mancha rosa tras el logo, ligeramente inclinada: lo destaca sin añadir otro color de marca.
                  Aparece un instante antes que el logo, ambos barriendo de izquierda a derecha. */}
              <span
                aria-hidden="true"
                className="enter-ltr absolute -inset-x-2 -inset-y-3 -z-10 sm:-inset-x-5 sm:-inset-y-5"
                style={{ "--d": "120ms" } as React.CSSProperties}
              >
                <span className="logo-blob absolute inset-0 -rotate-2 rounded-[46%_54%_52%_48%/58%_46%_54%_42%] bg-rosa-200" />
              </span>
              <span className="enter-ltr relative block" style={{ "--d": "330ms" } as React.CSSProperties}>
                {/* Letras algo más inclinadas que la mancha */}
                <Image src={logo} alt="¿Y de Postre?" priority className="h-auto w-full -rotate-3 dark:brightness-0 dark:invert" />
                <span className="sr-only"> — recetarios de repostería artesanal en PDF</span>
              </span>
            </span>
          </h1>

          <p className="lead enter mx-auto mt-12 max-w-[44ch] lg:mx-0" style={{ "--d": "480ms" } as React.CSSProperties}>
            Recetarios en PDF con los postres que llevo haciendo desde pequeña. Cantidades exactas, trucos y paso
            a paso, para que te salgan como en casa, a la primera.
          </p>

          <div
            className="enter mt-7 flex flex-wrap justify-center gap-3 lg:justify-start"
            style={{ "--d": "580ms" } as React.CSSProperties}
          >
            <ButtonLink href="/#recetarios" variant="sell" size="lg">
              Descubrir recetarios
            </ButtonLink>
            <ButtonLink href="/#como" variant="ghost" size="lg">
              Cómo funciona
            </ButtonLink>
          </div>

          <ul
            className="enter mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-ink-soft lg:justify-start"
            style={{ "--d": "680ms" } as React.CSSProperties}
          >
            {["PDF tuyo para siempre", "Pago único", "Pago Móvil, Zelle, USDT y tarjeta"].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <CheckIcon className="size-4 text-cobalt" />
                {t}
              </li>
            ))}
          </ul>
        </div>

        {/* Escaparate de recetarios: primero en móvil, a la derecha en escritorio */}
        <div className="mx-auto w-full max-w-[26rem] max-lg:order-first lg:max-w-none">
          <HeroShowcase />
        </div>
      </div>

      {/* Cifras (integradas en el hero: un bloque menos y menos hueco) */}
      <dl
        data-placeholder
        className="mt-10 grid grid-cols-2 gap-x-6 gap-y-6 pt-8 text-center md:grid-cols-4 lg:mt-14"
      >
        {STATS.map((s) => (
          <div key={s.label} className="flex flex-col-reverse">
            <dt className="mt-1 text-sm text-ink-soft">{s.label}</dt>
            <dd className="text-[clamp(1.9rem,1.5rem+1.6vw,2.7rem)] font-bold leading-none tracking-tight text-cobalt">
              {s.value}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
