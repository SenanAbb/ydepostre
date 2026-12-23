/** Superficies de color de la marca (ver globals.css → [data-surface]). */
export type Surface = "crema" | "crema-50" | "rosa" | "celeste" | "cobalt" | "cobalt-900";

/** Color CSS de cada superficie, para fusionar el fondo con el de la sección anterior. */
export const surfaceVar: Record<Surface, string> = {
  crema: "var(--color-crema)",
  "crema-50": "var(--color-crema-50)",
  rosa: "var(--color-rosa)",
  celeste: "var(--color-celeste)",
  cobalt: "var(--color-cobalt)",
  "cobalt-900": "var(--color-cobalt-900)",
};
