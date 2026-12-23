/** Reglas de recetarios compartidas por cliente y servidor (sin zod: no engorda el paquete del navegador). */

/** Tamaño máximo de un PDF de recetario. */
export const MAX_PDF_BYTES = 40 * 1024 * 1024;

/** Lo que hace falta saber de un borrador para decidir si se puede publicar. `usd` null = sin precio; `ready` = PDF procesado. */
export type PublishCheck = { title: string; blurb: string; summary: string; usd: unknown; hasPdf: boolean; ready: boolean };

/** Lo que falta para poder publicar un borrador (vacío = listo). */
export function publishProblems(v: PublishCheck): string[] {
  const problems: string[] = [];
  if (!v.title.trim()) problems.push("Falta el título.");
  if (!v.summary.trim()) problems.push("Falta el resumen corto.");
  if (!v.blurb.trim()) problems.push("Falta la descripción.");
  if (v.usd === null) problems.push("Falta el precio en USD.");
  if (!v.hasPdf) problems.push("Falta subir el PDF.");
  else if (!v.ready) problems.push("El PDF aún no se ha procesado.");
  return problems;
}
