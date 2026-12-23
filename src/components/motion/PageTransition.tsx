import { ViewTransition, type ReactNode } from "react";

/**
 * Fundido entre páginas con la View Transitions API (skill vercel-react-view-transitions).
 * - Colocar en CADA página, envolviendo su contenido principal (nunca en el layout).
 * - `default="none"`: solo anima cuando se entra/sale de la página, no en cada actualización.
 * - La cabecera queda fuera (viewTransitionName="site-header") y no participa.
 * - Respeta prefers-reduced-motion (ver globals.css).
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      {children}
    </ViewTransition>
  );
}
