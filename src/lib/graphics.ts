/**
 * Siluetas de utensilios del briefing (public/brand/graphics/g0…g8.svg) y utilidades para colocarlas.
 * Lo usa Scatter (decoración dispersa por sección).
 */
export const SHAPES = [
  { w: 246, h: 219.5 },
  { w: 208, h: 258 },
  { w: 71.6, h: 314 },
  { w: 98.5, h: 389 },
  { w: 345, h: 172.6 },
  { w: 127.8, h: 309 },
  { w: 70.2, h: 361 },
  { w: 227, h: 192 },
  { w: 354, h: 259.6 },
] as const;

export const shapeUrl = (i: number) => `url(/brand/graphics/g${i}.svg)`;

/** Generador pseudoaleatorio determinista (el resultado es siempre el mismo, también en servidor). */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}
