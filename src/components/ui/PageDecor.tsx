"use client";

import type { CSSProperties } from "react";

import { useVisitSeed } from "@/hooks/useVisitSeed";
import { seeded } from "@/lib/graphics";

import { Scatter } from "./Scatter";
import { Shape } from "./Shape";

const KINDS = [
  { kind: "whisk", color: "var(--color-gold)", width: [38, 52] },
  { kind: "heart", color: "var(--color-magenta)", width: [36, 50] },
  { kind: "cake", color: "var(--color-cobalt)", width: [38, 52] },
  { kind: "rosca", color: "var(--color-gold)", width: [36, 48] },
  { kind: "elem", color: "var(--color-rosa)", width: [60, 84] },
] as const;
const DEPTHS = ["far", "mid", "near"] as const;
const COUNT = 6;

/**
 * Formas de primer plano al azar (cambian en cada visita, no en cada página): la altura se reparte en franjas, una forma por franja,
 * para que nunca se amontonen; el lado, el margen, el tamaño, el giro y el ritmo de flotado son aleatorios.
 */
function layout(seed: number) {
  const rnd = seeded(seed);
  const kinds = [...KINDS].sort(() => rnd() - 0.5);
  return Array.from({ length: COUNT }, (_, i) => {
    const k = kinds[i % kinds.length];
    const slot = 100 / COUNT;
    const top = 2 + i * slot + rnd() * slot * 0.75;
    const side: "left" | "right" = (i + (rnd() < 0.35 ? 1 : 0)) % 2 ? "right" : "left";
    const width = k.width[0] + rnd() * (k.width[1] - k.width[0]);
    // Posición dentro del margen libre a cada lado del contenido (el hueco entre el borde y la columna de 1180 px): nunca pisa el texto.
    const r = 0.05 + rnd() * 0.9;
    const offset = `max(0px, calc((100% - min(1180px, 100%)) / 2 * ${r.toFixed(3)} - ${(width * r).toFixed(1)}px))`;
    const style = { top: `${top}%`, [side]: offset, width: `${width.toFixed(0)}px`, color: k.color } as CSSProperties;
    return { key: i, kind: k.kind, depth: DEPTHS[Math.floor(rnd() * DEPTHS.length)], tilt: Math.round((rnd() - 0.5) * 40), dur: 9 + Math.round(rnd() * 5), delay: -Math.round(rnd() * 8), style };
  });
}

/**
 * Decoración de las páginas interiores (la home la lleva por secciones): utensilios tono sobre tono y formas flotantes con sombra,
 * repartidos al azar por los lados (distintos en cada visita) y con aire entre ellos. Va dentro de un `<main className="relative">`;
 * el contenido (`.wrap`, z-index mayor) queda siempre por encima y las formas solo ocupan los márgenes. No se usa en el panel de administración.
 */
export function PageDecor({ seed = 41 }: { seed?: number }) {
  const visit = useVisitSeed();
  const shapes = visit === null ? [] : layout((visit * 17 + seed * 104729) % 4294967296);
  return (
    <>
      {/* Cajas centradas de ancho tope: en pantallas muy anchas las piezas no crecen sin límite ni se alejan del contenido. */}
      <Scatter
        tone="rosa"
        count={5}
        spacing={22}
        scale={0.5}
        seed={seed}
        aspect={1.5}
        keepClear={{ x: 17, y: 0, w: 66, h: 100 }}
        className="!inset-x-auto !left-1/2 w-full max-w-[1500px] -translate-x-1/2"
      />
      <div className="floaties !inset-x-auto !left-1/2 w-full max-w-[1500px] -translate-x-1/2" aria-hidden="true">
        {shapes.map((s) => (
          <Shape key={s.key} kind={s.kind} depth={s.depth} tilt={s.tilt} dur={s.dur} delay={s.delay} style={s.style} />
        ))}
      </div>
    </>
  );
}
