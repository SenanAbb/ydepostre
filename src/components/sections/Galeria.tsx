import Image from "next/image";

import { Reveal } from "@/components/motion/Reveal";
import { Section } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import { SectionHead } from "@/components/ui/SectionHead";
import { Shape } from "@/components/ui/Shape";
import { GALERIA } from "@/lib/content";

/** Mosaico "Mis postres": rompe el ritmo de rejillas de 3 y aprovecha la fotografía de la clienta. */
export function Galeria() {
  return (
    <Section
      id="postres"
      surface="crema"
      edge="drip"
      labelledBy="postres-title"
      scatter={{ tone: "rosa", count: 5, spacing: 26, seed: 5, keepClear: { x: 20, y: 0, w: 60, h: 20 }, aspect: 1.1 }}
      floaties={
        <>
          <Shape kind="cake" depth="near" tilt={-6} style={{ top: "5%", left: "3%", width: "80px", color: "var(--color-cobalt)" }} dur={12} />
          <Shape kind="heart" depth="mid" lgOnly tilt={10} style={{ top: "12%", right: "7%", width: "54px", color: "var(--color-magenta)" }} dur={10} delay={-4} />
          <Shape kind="rosca" depth="mid" lgOnly tilt={8} style={{ top: "40%", right: "3%", width: "60px", color: "var(--color-rosa)" }} dur={13} delay={-6} />
        </>
      }
    >
      <SectionHead
        id="postres-title"
        eyebrow="Mi cocina"
        title={
          <>
            Lo que sale de mi <span className="script">horno</span>
          </>
        }
        lead="Postres hechos a mano, uno a uno. Estas fotos son de mi cocina, no de un banco de imágenes."
      />

      {/* Rejilla uniforme: sin huecos. En móvil la primera foto ocupa 2 columnas para cerrar la fila. */}
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {GALERIA.map((g, i) => (
          <Reveal
            as="li"
            key={g.label}
            index={i % 3}
            variant="photo"
            className={cn(
              "zoom-frame relative aspect-[7/8] overflow-hidden rounded-3xl bg-rosa-200 shadow-card",
              i === 0 && "col-span-2 aspect-[4/3] lg:col-span-1 lg:aspect-[7/8]",
            )}
          >
            <Image
              src={g.src}
              alt={g.alt}
              fill
              placeholder="blur"
              sizes="(min-width: 1180px) 380px, (min-width: 1024px) 32vw, (min-width: 640px) 48vw, 94vw"
              className="zoom-img object-cover object-[50%_40%]"
            />
            <span className="absolute bottom-3 left-3 rounded-full bg-crema-50/90 px-3 py-1 text-xs font-semibold text-cobalt backdrop-blur-sm">
              {g.label}
            </span>
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}
