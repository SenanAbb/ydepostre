"use client";

import {
  useEffect,
  useRef,
  type ElementType,
  type HTMLAttributes,
  type ReactNode,
} from "react";

import { watchInView } from "./observe";

type Props = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  children?: ReactNode;
};

/**
 * Marca con data-inview mientras el elemento está en pantalla. El CSS usa ese atributo
 * para que formas flotantes y goteos solo se animen cuando se ven (ahorra batería y GPU).
 */
export function InView({ as: Tag = "div", children, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return watchInView(el, (visible) => {
      if (visible) el.setAttribute("data-inview", "");
      else el.removeAttribute("data-inview");
    });
  }, []);

  const Component = Tag as ElementType;
  return (
    <Component ref={ref} {...rest}>
      {children}
    </Component>
  );
}
