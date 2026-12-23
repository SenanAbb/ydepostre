import type { CSSProperties } from "react";

import { CakeIcon, HeartIcon, RoscaIcon, WhiskIcon } from "./Icons";

const icons = { whisk: WhiskIcon, heart: HeartIcon, rosca: RoscaIcon, cake: CakeIcon } as const;

type Props = {
  kind: keyof typeof icons | "elem";
  /** Posición y tamaño, p. ej. { top: "16%", left: "5%", width: "78px" } */
  style: CSSProperties;
  /** Duración y desfase del flotado (s). */
  dur?: number;
  delay?: number;
  /** Profundidad: "far" (lejos: más pequeña de efecto, sombra mínima, flota poco), "mid" o "near" (cerca: sombra marcada, flota más). */
  depth?: "far" | "mid" | "near";
  /** Inclinación inicial en grados (cada pieza con la suya: composición menos rígida). */
  tilt?: number;
  /** Solo desde 1024 px: las piezas cercanas al centro (secundarias) no se muestran en tableta, donde taparían texto. */
  lgOnly?: boolean;
};

/** Forma decorativa flotante. Oculta en móvil; el flotado solo corre con la sección a la vista. */
export function Shape({ kind, style, dur = 9, delay = 0, depth = "mid", tilt = 0, lgOnly = false }: Props) {
  const css = { ...style, rotate: `${tilt}deg`, "--dur": `${dur}s`, "--delay": `${delay}s` } as CSSProperties;
  const Icon = kind === "elem" ? null : icons[kind];
  return (
    <div className="shape" data-depth={depth} data-lg={lgOnly || undefined} style={css}>
      {Icon ? <Icon /> : <div className="shape-elem" />}
    </div>
  );
}
