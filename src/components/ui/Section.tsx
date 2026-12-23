import type { ComponentProps, CSSProperties, ReactNode } from "react";

import { InView } from "@/components/motion/InView";
import { cn } from "@/lib/cn";
import { surfaceVar, type Surface } from "@/lib/surfaces";

import { Drip } from "./Drip";
import { Scatter } from "./Scatter";
import { Wave } from "./Wave";

type Props = {
  id?: string;
  surface: Surface;
  /** Superficie de la sección anterior: el fondo se funde suavemente desde ese color (sin corte seco). */
  from?: Surface;
  /** Borde de marca que cuelga sobre la sección siguiente: goteo (contrastes fuertes) u ondas (cambios suaves). */
  edge?: "drip" | "wave";
  /** Utensilios de marca dispersos por capas (ver Scatter): tono y dispersión por sección. */
  scatter?: ComponentProps<typeof Scatter>;
  /** Formas flotantes decorativas (<Shape />). */
  floaties?: ReactNode;
  labelledBy?: string;
  className?: string;
  wrapClassName?: string;
  children: ReactNode;
};

export function Section({
  id,
  surface,
  from,
  edge,
  scatter,
  floaties,
  labelledBy,
  className,
  wrapClassName,
  children,
}: Props) {
  return (
    <InView
      as="section"
      id={id}
      aria-labelledby={labelledBy}
      data-surface={surface}
      data-from={from}
      style={from ? ({ "--from": surfaceVar[from] } as CSSProperties) : undefined}
      className={cn("relative pb-(--section-y) pt-(--section-top)", className)}
    >
      {scatter ? <Scatter {...scatter} /> : null}
      {floaties ? (
        <div className="floaties" aria-hidden="true">
          {floaties}
        </div>
      ) : null}
      <div className={cn("wrap", wrapClassName)}>{children}</div>
      {edge === "drip" ? <Drip /> : edge === "wave" ? <Wave /> : null}
    </InView>
  );
}
