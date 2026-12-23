/**
 * Goteo de marca: cuelga de la sección sobre la siguiente (hereda el color de su superficie).
 * Cada gota tiene cuello cóncavo y punta redondeada. NO se estira: el goteo es una tira de "baldosas" de
 * tamaño fijo (escalado uniforme por --gfx-k) centradas y recortadas por los lados, así que las gotas
 * conservan su forma en cualquier ancho de pantalla. La banda continua superior va aparte (sin costuras).
 */
const BAND = 38; // altura de la banda continua superior (unidades de la baldosa)
const TILE_W = 640;
const TILE_H = 120; // más alto que la gota más larga estirada por la animación (x1,16)

type DripShape = { x: number; len: number; w: number };
type Droplet = { cx: number; cy: number; s: number };
type Tile = { drips: readonly DripShape[]; droplets: readonly Droplet[] };

/**
 * Tres variantes con ritmo irregular (largos, anchos y separaciones sin patrón; alguna gota diminuta y pares de
 * gotas cercanas, como el glaseado de verdad). Valores escritos a mano: nada de "grande, pequeña, grande…".
 * Separación mínima entre gotas: 24 unidades (las curvas de unión no se pisan).
 */
const TILE_A: Tile = {
  drips: [
    { x: 26, len: 46, w: 26 },
    { x: 92, len: 40, w: 22 },
    { x: 188, len: 62, w: 30 },
    { x: 262, len: 18, w: 16 },
    { x: 336, len: 34, w: 20 },
    { x: 380, len: 38, w: 22 },
    { x: 470, len: 54, w: 28 },
    { x: 560, len: 30, w: 18 },
  ],
  droplets: [
    { cx: 103, cy: 92, s: 3.2 },
    { cx: 270, cy: 74, s: 2.4 },
    { cx: 424, cy: 64, s: 2.6 },
    { cx: 569, cy: 86, s: 3 },
  ],
};
const TILE_B: Tile = {
  drips: [
    { x: 40, len: 34, w: 22 },
    { x: 128, len: 58, w: 30 },
    { x: 210, len: 26, w: 18 },
    { x: 262, len: 44, w: 24 },
    { x: 350, len: 20, w: 16 },
    { x: 420, len: 50, w: 28 },
    { x: 490, len: 36, w: 20 },
    { x: 572, len: 42, w: 24 },
  ],
  droplets: [
    { cx: 219, cy: 80, s: 3 },
    { cx: 358, cy: 74, s: 2.6 },
    { cx: 300, cy: 62, s: 2.4 },
    { cx: 584, cy: 94, s: 2.8 },
  ],
};
const TILE_C: Tile = {
  drips: [
    { x: 34, len: 28, w: 18 },
    { x: 98, len: 50, w: 26 },
    { x: 186, len: 44, w: 24 },
    { x: 262, len: 56, w: 30 },
    { x: 350, len: 24, w: 16 },
    { x: 408, len: 30, w: 20 },
    { x: 500, len: 60, w: 28 },
    { x: 580, len: 38, w: 22 },
  ],
  droplets: [
    { cx: 43, cy: 82, s: 3 },
    { cx: 150, cy: 60, s: 2.4 },
    { cx: 358, cy: 78, s: 2.6 },
    { cx: 418, cy: 86, s: 3.2 },
  ],
};
/** 4 baldosas × 640 × 1,1 = 2816 px: cubre pantallas de hasta 2560 px. Sin baldosas contiguas repetidas. */
const TILES = [TILE_A, TILE_C, TILE_B, TILE_A] as const;

function dripPath({ x, len, w }: DripShape): string {
  const r = w / 2;
  const end = BAND + len - r; // donde empieza la punta redondeada
  // Arranca 3 unidades por encima de la banda: solape que elimina la costura.
  return (
    `M${x - 12} ${BAND - 3} V${BAND} C${x} ${BAND} ${x} ${BAND + 8} ${x} ${BAND + 18} V${end}` +
    `a${r} ${r} 0 0 0 ${w} 0 V${BAND + 18} C${x + w} ${BAND + 8} ${x + w} ${BAND} ${x + w + 12} ${BAND} V${BAND - 3}Z`
  );
}

/** Cuerpo de la gota sin el cuello cóncavo: base del sombreado de volumen (no tiene costura con la banda). */
function stemPath({ x, len, w }: DripShape): string {
  const r = w / 2;
  const end = BAND + len - r;
  return `M${x} ${BAND + 18} V${end} a${r} ${r} 0 0 0 ${w} 0 V${BAND + 18}Z`;
}

/** Reflejo del glaseado: trazo fino en el lado izquierdo (la luz viene de arriba a la izquierda). */
function shinePath({ x, len, w }: DripShape): string {
  const top = BAND + 16;
  const bottom = BAND + len - w * 0.55;
  return `M${x + w * 0.28} ${top} V${Math.max(top + 4, bottom)}`;
}

function dropletPath({ cx, cy, s }: Droplet): string {
  return (
    `M${cx} ${cy - s * 1.7} C${cx + s * 0.3} ${cy - s * 0.9} ${cx + s} ${cy - s * 0.4} ${cx + s} ${cy + s * 0.15}` +
    `a${s} ${s} 0 0 1 ${-2 * s} 0 C${cx - s} ${cy - s * 0.4} ${cx - s * 0.3} ${cy - s * 0.9} ${cx} ${cy - s * 1.7}Z`
  );
}

export function Drip() {
  return (
    <div className="drip" aria-hidden="true">
      <div className="drip-band" />
      <div className="drip-row">
        {TILES.map((tile, t) => (
          <svg key={t} className="drip-tile" viewBox={`0 0 ${TILE_W} ${TILE_H}`}>
            <defs>
              {/* Volumen: el lado inferior derecho se oscurece apenas, como una gota abombada */}
              <linearGradient id={`drip-shade-${t}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0.5" stopColor="#162163" stopOpacity="0" />
                <stop offset="1" stopColor="#162163" stopOpacity="0.07" />
              </linearGradient>
            </defs>
            {tile.drips.map((d, i) => (
              <g key={d.x} className="blob" style={{ animationDelay: `${-(i + t * 3) * 0.85}s` }}>
                <path d={dripPath(d)} />
                <path d={stemPath(d)} fill={`url(#drip-shade-${t})`} />
                <path d={shinePath(d)} className="drip-shine" />
              </g>
            ))}
            {tile.droplets.map((d, i) => (
              <path key={d.cx} className="droplet" d={dropletPath(d)} style={{ animationDelay: `${-(i + t * 2) * 1.7}s` }} />
            ))}
          </svg>
        ))}
      </div>
    </div>
  );
}
