import type { ComponentProps, CSSProperties, ReactNode } from "react";

import { InView } from "@/components/motion/InView";
import { cn } from "@/lib/cn";
import { surfaceVar, type Surface } from "@/lib/surfaces";

import { Drip } from "./Drip";
import { Scatter } from "./Scatter";

type Props = {
  id?: string;
  surface: Surface;
  /** Superficie de la sección anterior: el fondo se funde suavemente desde ese color (sin corte seco). */
  from?: Surface;
  /** Goteo de marca sobre la sección siguiente (para contrastes fuertes donde el degradado quedaría turbio). */
  drip?: boolean;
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
  drip,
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
      {drip ? <Drip /> : null}
    </InView>
  );
}
