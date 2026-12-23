import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

import type { Recetario } from "@/lib/content";
import { getFeatured } from "@/lib/recetarios/catalog";

/**
 * Posición de cada libro en el abanico (x, y y anchura `w` en cqw: % del ancho del escaparate), su inclinación `r` y
 * su llegada: las laterales salen de un mazo abajo en el centro, una tras otra (`delay`); la central (`drop`) cae desde
 * arriba, opaca, y aterriza la última encima de las otras (así no las atraviesa).
 */
const FAN: { x: number; y: number; w: number; r: number; z: number; badge: "left" | "right"; delay: number; spin: number; drop?: boolean }[] = [
  { x: 0, y: 26, w: 36, r: -8, z: 1, badge: "left", delay: 450, spin: -16 },
  { x: 64, y: 21, w: 36, r: 7, z: 2, badge: "right", delay: 750, spin: 14 },
  { x: 29, y: 6, w: 42, r: 1.5, z: 3, badge: "right", delay: 1050, spin: 0, drop: true },
];
/** Centro del mazo, en cqw. */
const DECK = { x: 50, y: 78 };
const RATIO = 842 / 596;

function Book({ r, f }: { r: Recetario; f: (typeof FAN)[number] }) {
  const style = {
    "--x": f.x,
    "--y": f.y,
    "--w": f.w,
    "--r": `${f.r}deg`,
    "--z": f.z,
    "--d": `${f.delay}ms`,
    "--bob": `${(f.delay % 3) * -1.3}s`,
    // Desde dónde llega: del centro del mazo a su sitio final
    "--fx": f.drop ? "0cqw" : `${DECK.x - (f.x + f.w / 2)}cqw`,
    "--fy": f.drop ? "-9cqw" : `${DECK.y - (f.y + (f.w * RATIO) / 2)}cqw`,
    "--fr": `${f.spin - f.r}deg`,
    "--fs": f.drop ? 1.12 : 0.7,
    "--fo": f.drop ? 1 : 0.65,
  } as CSSProperties;
  return (
    <Link href={`/recetarios/${r.slug}`} aria-label={`Ver el recetario de ${r.title}`} className="hero-book" style={style}>
      <span className="hero-bob">
        <Image
          src={r.cover}
          alt=""
          fill
          priority
          placeholder="blur"
          /* Las portadas van giradas y se remuestrean: se sirve el WebP original de 640 px (ya optimizado por el pipeline)
             en vez de versiones recomprimidas de 256–384 px, que se veían blandas en pantallas de 1× y 2×. */
          unoptimized
          sizes="(min-width: 1024px) 14rem, 10rem"
          className="hero-cover"
        />
        {/* Sello redondo con la ilustración del postre */}
        <span className={`hero-badge hero-badge-${f.badge}`}>
          <Image src={r.illustration} alt="" fill sizes="7rem" className="object-cover" />
        </span>
      </span>
    </Link>
  );
}

/**
 * Escaparate del hero: las portadas reales de los recetarios en abanico, cada una con el sello ilustrado de su postre.
 * Es el producto, no una foto de ambiente. Cada portada lleva a su recetario.
 */
export async function HeroShowcase() {
  // Los destacados en orden manual; si falta alguno (archivado o sin publicar), entran los siguientes más recientes.
  const featured = await getFeatured(FAN.length);
  return (
    <div className="hero-stage" role="group" aria-label="Nuestros recetarios">
      <span aria-hidden="true" className="hero-halo" />
      {featured.map((r, i) => (
        <Book key={r.slug} r={r} f={FAN[i]} />
      ))}
    </div>
  );
}
