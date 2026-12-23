/**
 * Goteo de marca: cuelga de la sección sobre la siguiente (hereda el color de su superficie).
 * Cada gota tiene cuello cóncavo y punta redondeada; largos y anchos variados para que no parezca un patrón.
 */
const BAND = 38; // altura de la banda continua superior
const DRIPS = [
  { x: 50, len: 44, w: 24 },
  { x: 190, len: 28, w: 18 },
  { x: 330, len: 56, w: 28 },
  { x: 500, len: 34, w: 20 },
  { x: 650, len: 50, w: 26 },
  { x: 810, len: 30, w: 18 },
  { x: 940, len: 54, w: 28 },
  { x: 1090, len: 36, w: 20 },
] as const;

/** Gotitas sueltas que ya han goteado (pocas y pequeñas, para que no sature). */
const DROPLETS = [
  { cx: 199, cy: 84, s: 3.4 },
  { cx: 510, cy: 90, s: 3 },
  { cx: 819, cy: 86, s: 3.6 },
  { cx: 1100, cy: 93, s: 2.8 },
  { cx: 262, cy: 62, s: 2.4 },
] as const;

function dropletPath({ cx, cy, s }: (typeof DROPLETS)[number]): string {
  return (
    `M${cx} ${cy - s * 1.7} C${cx + s * 0.3} ${cy - s * 0.9} ${cx + s} ${cy - s * 0.4} ${cx + s} ${cy + s * 0.15}` +
    `a${s} ${s} 0 0 1 ${-2 * s} 0 C${cx - s} ${cy - s * 0.4} ${cx - s * 0.3} ${cy - s * 0.9} ${cx} ${cy - s * 1.7}Z`
  );
}

function dripPath({ x, len, w }: (typeof DRIPS)[number]): string {
  const r = w / 2;
  const end = BAND + len - r; // donde empieza la punta redondeada
  return (
    `M${x - 12} ${BAND - 3} V${BAND} C${x} ${BAND} ${x} ${BAND + 8} ${x} ${BAND + 18} V${end}` +
    `a${r} ${r} 0 0 0 ${w} 0 V${BAND + 18} C${x + w} ${BAND + 8} ${x + w} ${BAND} ${x + w + 12} ${BAND} V${BAND - 3}Z`
  );
}

export function Drip() {
  return (
    <div className="drip" aria-hidden="true">
      <svg viewBox="0 0 1200 100" preserveAspectRatio="none">
        <path d={`M0 0H1200V${BAND}H0Z`} />
        {DRIPS.map((d, i) => (
          <path key={d.x} className="blob" d={dripPath(d)} style={{ animationDelay: `${-i * 0.85}s` }} />
        ))}
        {DROPLETS.map((d, i) => (
          <path key={d.cx} className="droplet" d={dropletPath(d)} style={{ animationDelay: `${-i * 1.7}s` }} />
        ))}
      </svg>
    </div>
  );
}
