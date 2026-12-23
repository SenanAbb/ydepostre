"use client";

import {
  useEffect,
  useRef,
  type CSSProperties,
  type ElementType,
  type HTMLAttributes,
  type ReactNode,
} from "react";

import { revealOnce } from "./observe";

type Props = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  /** Posición dentro de un grupo, para escalonar la entrada (80 ms por paso). */
  index?: number;
  variant?: "photo";
  children?: ReactNode;
};

/**
 * Revela su contenido al entrar en pantalla (opacidad + desplazamiento corto + desenfoque leve).
 * El estado oculto solo existe si hay JS (clase .js en <html>): sin JS el contenido se ve siempre.
 */
export function Reveal({ as: Tag = "div", index = 0, variant, style, children, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.hasAttribute("data-in")) return;
    return revealOnce(el, () => el.setAttribute("data-in", ""));
  }, []);

  const Component = Tag as ElementType;
  return (
    <Component
      ref={ref}
      data-reveal={variant ?? ""}
      style={{ "--i": index, ...style } as CSSProperties}
      {...rest}
    >
      {children}
    </Component>
  );
}
