import Image from "next/image";

import logo from "@/assets/brand/logotipo-horizontal.svg";
import { ButtonLink } from "@/components/ui/Button";
import { DownloadIcon, HeartIcon } from "@/components/ui/Icons";
import { Section } from "@/components/ui/Section";
import { Shape } from "@/components/ui/Shape";
import { heroImage, STATS } from "@/lib/content";

/** Pegatina flotante sobre la foto. */
function Sticker({ icon, small, big, className, delay }: { icon: "download" | "heart"; small: string; big: string; className: string; delay: number }) {
  return (
    <div
      className={`enter absolute flex items-center gap-2.5 rounded-2xl border border-ink/10 bg-crema-50 px-3 py-2 shadow-card sm:px-4 sm:py-3 ${className}`}
      style={{ "--d": `${delay}ms` } as React.CSSProperties}
    >
      {icon === "download" ? (
        <DownloadIcon className="size-6 shrink-0 text-magenta sm:size-8" />
      ) : (
        <HeartIcon className="size-6 shrink-0 text-magenta sm:size-8" />
      )}
      <div className="leading-tight">
        <small className="block text-xs text-ink-soft">{small}</small>
        <b className="text-[0.95rem] font-semibold text-cobalt">{big}</b>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <Section
      id="inicio"
      surface="crema"
      className="pt-[calc(var(--header-h)+1rem)] pb-10 lg:pt-[calc(var(--header-h)+2.5rem)]"
      scatter={{ tone: "rosa", count: 6, spacing: 24, seed: 3, aspect: 1.5 }}
      floaties={
        <>
          <Shape kind="whisk" style={{ top: "18%", left: "3%", width: "64px", color: "var(--color-gold)" }} dur={10} />
          <Shape kind="elem" style={{ bottom: "26%", left: "1%", width: "104px", color: "var(--color-rosa)" }} dur={12} delay={-3} />
          <Shape kind="heart" style={{ top: "12%", right: "3%", width: "60px", color: "var(--color-magenta)" }} dur={9} delay={-5} />
        </>
      }
    >
      <div className="grid items-center gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
        {/* Texto (primero en el DOM para lectores de pantalla; en móvil la foto se muestra antes) */}
        <div className="text-center lg:text-left">
          <span className="eyebrow enter justify-center lg:justify-start" style={{ "--d": "60ms" } as React.CSSProperties}>
            Repostería artesanal
          </span>

          <h1 className="mt-6">
            <span className="enter-logo relative mx-auto block w-[min(100%,34rem)] lg:mx-0 lg:w-[min(100%,37rem)]" style={{ "--d": "120ms" } as React.CSSProperties}>
              {/* Mancha rosa tras el logo: lo destaca sin añadir otro color de marca */}
              <span
                aria-hidden="true"
                className="absolute -inset-x-2 -inset-y-3 -z-10 -rotate-2 sm:-inset-x-5 sm:-inset-y-5 rounded-[46%_54%_52%_48%/58%_46%_54%_42%] bg-rosa-200"
              />
              <Image src={logo} alt="¿Y de Postre?" priority className="relative h-auto w-full" />
            </span>
            <span
              className="enter script mt-3 block text-tagline text-magenta"
              style={{ "--d": "380ms" } as React.CSSProperties}
            >
              a tu cocina
            </span>
          </h1>

          <p className="lead enter mx-auto mt-5 max-w-[44ch] lg:mx-0" style={{ "--d": "480ms" } as React.CSSProperties}>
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
        </div>

        {/* Foto: compacta y primera en móvil; a la derecha en escritorio */}
        <div className="enter-photo relative mx-auto w-full max-w-[26rem] max-lg:order-first lg:max-w-none" style={{ "--d": "0ms" } as React.CSSProperties}>
          <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem] shadow-photo sm:aspect-[4/3] lg:aspect-[4/5] lg:rounded-[2.25rem]">
            <Image
              src={heroImage.src}
              alt={heroImage.alt}
              fill
              priority
              placeholder="blur"
              sizes="(min-width: 1024px) 40vw, (min-width: 640px) 26rem, 92vw"
              className="object-cover object-[50%_42%]"
            />
          </div>
          <Sticker icon="download" small="Al instante" big="PDF descargable" className="left-3 top-3 lg:-left-6 lg:top-6" delay={700} />
          <Sticker icon="heart" small="Hecho con" big="cariño de casa" className="bottom-3 right-3 max-sm:hidden lg:-right-5 lg:bottom-8" delay={820} />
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
