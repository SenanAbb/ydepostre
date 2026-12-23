import { z } from "zod";

/** Imagen ya procesada: `key` en el almacenamiento público (la URL se resuelve en servidor con `storage().publicUrl`). */
export type AssetImage = { key: string; width: number; height: number; blur?: string };
export type PageAsset = AssetImage & { locked: boolean };
/** `cover` es null mientras no se ha procesado el PDF (la imagen principal puede subirse antes). Una versión lista siempre la tiene. */
export type VersionAssets = {
  cover: AssetImage | null;
  /** Foto del sello subida a mano desde el panel (manda sobre la automática). */
  hero: AssetImage | null;
  /** Ilustración del postre sacada sola del PDF al procesarlo (puede no haber ninguna). */
  heroAuto?: AssetImage | null;
  pages: PageAsset[];
};

export { MAX_PDF_BYTES, publishProblems } from "./rules";

const text = (max: number) => z.string().trim().max(max);

/**
 * Contenido editable de un borrador. Se valida en servidor (el formulario repite los mismos límites).
 * `usd` null = sin precio todavía (no se puede publicar).
 */
export const ContentSchema = z.object({
  title: text(120),
  blurb: text(400),
  summary: text(120),
  premium: z.boolean(),
  usd: z.number().min(0).max(9999.99).nullable(),
  oldUsd: z.number().min(0).max(9999.99).nullable(),
  highlights: z.array(z.object({ value: text(12).min(1), label: text(24).min(1) })).max(6),
  inside: z.array(z.object({ label: text(40).min(1), items: z.array(text(60).min(1)).max(12) })).max(8),
  includes: z.array(text(120).min(1)).max(12),
  reviewed: z.array(text(60).min(1)).max(8),
});
export type Content = z.infer<typeof ContentSchema>;

export const slugify = (title: string) =>
  title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
