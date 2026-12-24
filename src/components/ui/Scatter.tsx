"use client";

import type { CSSProperties } from "react";

import { useVisitSeed } from "@/hooks/useVisitSeed";
import { seeded, SHAPES, shapeUrl } from "@/lib/graphics";

type Props = {
  /** Color de las piezas (según la superficie sobre la que van). */
  tone: "rosa" | "magenta" | "light" | "cobalt";
  /** Nº máximo de piezas. Pueden salir menos si `spacing` no deja sitio. */
  count?: number;
  /**
   * Dispersión: distancia mínima entre los centros de dos piezas, en % del ANCHO de la sección.
   * Si hay una pieza, no puede haber otra más cerca que esto. Mayor = más aireado (típico 10–22).
   */
  spacing?: number;
  /** Distingue la distribución de cada sección (se combina con la semilla aleatoria de la visita). */
  seed?: number;
  /** Proporción ancho/alto aproximada de la sección en escritorio (para medir la distancia en vertical). */
  aspect?: number;
  /** Multiplica el tamaño de las piezas sin cambiar la distancia entre ellas (más aire entre piezas pequeñas). Por defecto 1. */
  scale?: number;
  /** Zona sin piezas, en % (x, y, ancho, alto), p. ej. para no taparle nada a un texto. */
  keepClear?: { x: number; y: number; w: number; h: number };
  className?: string;
};

/** Profundidad: más lejos = más grande, más tenue (efecto de capas). `size` = lado largo, en fracción de `spacing`. */
const DEPTHS = [
  { name: "back", size: 0.62, opacity: 0.5 },
  { name: "mid", size: 0.46, opacity: 0.8 },
  { name: "front", size: 0.32, opacity: 1 },
] as const;

type Piece = { x: number; y: number; shape: number; rot: number; depth: (typeof DEPTHS)[number] };

/**
 * Decoración dispersa de utensilios de marca, por capas y sin solaparse: se colocan por muestreo con rechazo
 * (la semilla cambia en cada visita) y cada pieza nueva debe quedar a más de `spacing` de todas las anteriores. El tamaño de cada
 * pieza es ≤ 62 % de `spacing`, así que dos piezas nunca se tocan. Tamaños en `cqw` (relativos al ancho de la
 * sección): la composición escala con la pantalla sin deformarse. Las piezas quedan siempre enteras dentro de la
 * sección en vertical (los bordes entre secciones no las cortan); por los lados sí pueden asomar y recortarse.
 */
function place({ count, spacing, seed, aspect, scale, keepClear }: Required<Pick<Props, "count" | "spacing" | "seed" | "aspect" | "scale">> & Pick<Props, "keepClear">): Piece[] {
  const rnd = seeded(seed);
  const pieces: Piece[] = [];
  for (let attempt = 0; attempt < count * 60 && pieces.length < count; attempt++) {
    const depth = DEPTHS[Math.floor(rnd() * DEPTHS.length)];
    // Margen vertical (en % de la altura) para que la pieza entera quepa y no la corte el borde de la sección.
    // 1 cqw equivale a `aspect` % de la altura de la sección.
    const margin = spacing * depth.size * scale * 0.72 * aspect;
    if (margin >= 48) continue;
    const x = 2 + rnd() * 96;
    const y = margin + rnd() * (100 - 2 * margin);
    if (keepClear && x > keepClear.x && x < keepClear.x + keepClear.w && y > keepClear.y && y < keepClear.y + keepClear.h) continue;
    // y en % de la altura -> se pasa a "% de ancho" multiplicando por 100/aspect/100 = 1/aspect
    const tooClose = pieces.some((p) => Math.hypot(p.x - x, (p.y - y) / aspect) < spacing);
    if (tooClose) continue;
    pieces.push({
      x,
      y,
      shape: Math.floor(rnd() * SHAPES.length),
      rot: (rnd() - 0.5) * 100,
      depth,
    });
  }
  return pieces;
}

export function Scatter({ tone, count = 18, spacing = 14, seed = 1, aspect = 1.6, scale = 1, keepClear, className }: Props) {
  const visit = useVisitSeed();
  // Sin semilla de visita (servidor/hidratación) no se pinta nada: es decoración y aparece con un fundido.
  if (visit === null) return null;
  // `seed` de cada sección se mezcla con la de la visita: cada sección distinta, cada visita distinta.
  const pieces = place({ count, spacing, seed: (visit * 31 + seed * 7919) % 4294967296, aspect, scale, keepClear });
  return (
    <div className={`scatter ${className ?? ""}`} data-tone={tone} aria-hidden="true">
      {pieces.map((p, i) => {
        const { w, h } = SHAPES[p.shape];
        const long = spacing * p.depth.size * scale; // lado largo, en cqw
        const width = w >= h ? long : (long * w) / h;
        const height = w >= h ? (long * h) / w : long;
        const style = {
          "--m": shapeUrl(p.shape),
          left: `${p.x}%`,
          // Red de seguridad: si la sección resulta más baja de lo supuesto, la pieza se queda dentro igualmente.
          top: `clamp(${long * 0.72}cqw, ${p.y}%, calc(100% - ${long * 0.72}cqw))`,
          width: `${width}cqw`,
          height: `${height}cqw`,
          opacity: p.depth.opacity,
          transform: `translate(-50%, -50%) rotate(${p.rot}deg)`,
        } as CSSProperties;
        // En móvil se ocultan las piezas alternas: la pantalla es estrecha y se vería recargado.
        return <i key={i} className={`scatter-item ${i % 2 ? "max-sm:hidden" : ""}`} style={style} />;
      })}
    </div>
  );
}
