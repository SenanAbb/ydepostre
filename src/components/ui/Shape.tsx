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
};

/** Forma decorativa flotante. Oculta en móvil; el flotado solo corre con la sección a la vista. */
export function Shape({ kind, style, dur = 9, delay = 0 }: Props) {
  const css = { ...style, "--dur": `${dur}s`, "--delay": `${delay}s` } as CSSProperties;
  if (kind === "elem") return <div className="shape shape-elem" style={css} />;
  const Icon = icons[kind];
  return (
    <div className="shape" style={css}>
      <Icon />
    </div>
  );
}
