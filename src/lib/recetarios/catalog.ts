import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import type { Prisma, RecetarioVersion } from "@/generated/prisma/client";
import type { Recetario } from "@/lib/content";
import { db } from "@/lib/db";
import { storage } from "@/lib/storage";

import type { AssetImage, Content, VersionAssets } from "./schema";

/** Etiqueta de la caché del catálogo: publicar, archivar o destacar la invalida (`revalidateTag`). */
export const CATALOG_TAG = "recetarios";

type PublishedRow = Prisma.RecetarioGetPayload<{ include: { versions: true } }>;

const image = (a: AssetImage) => ({ src: storage().publicUrl(a.key), width: a.width, height: a.height, ...(a.blur ? { blurDataURL: a.blur } : {}) });

/**
 * Versión de BD → el objeto que consumen las pantallas (la misma para el catálogo y para la vista previa de un borrador).
 * Datos ya procesados: no se calcula nada al visitar. `null` si aún no se puede mostrar (sin portada o sin precio).
 */
export function versionToRecetario(slug: string, v: RecetarioVersion | undefined): Recetario | null {
  const assets = v?.assets as VersionAssets | null | undefined;
  if (!v || !assets?.cover || v.usd === null) return null;
  const c = v as unknown as Content & { pdfBytes: bigint | null };
  const cover = image(assets.cover);
  return {
    slug,
    title: v.title,
    premium: v.premium,
    rating: null,
    blurb: v.blurb,
    summary: v.summary,
    highlights: c.highlights,
    inside: c.inside,
    includes: c.includes,
    reviewed: c.reviewed,
    usd: Number(v.usd),
    ...(v.oldUsd === null ? {} : { oldUsd: Number(v.oldUsd) }),
    cover,
    illustration: image(assets.hero ?? assets.heroAuto ?? assets.cover),
    pages: assets.pages.map((p) => ({ ...image(p), locked: p.locked })),
    pdfMB: v.pdfBytes === null ? 0 : Math.round((Number(v.pdfBytes) / 1e6) * 10) / 10,
  };
}

const toRecetario = (r: PublishedRow) => versionToRecetario(r.slug, r.versions.find((x) => x.state === "published"));

/**
 * Recetarios publicados, en el orden del catálogo y de la portada: primero los destacados (orden manual) y luego los
 * más recientes. Si un destacado se archiva, la portada se rellena sola con el siguiente. En caché hasta que el admin cambia algo.
 */
export async function getCatalog(): Promise<Recetario[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");

  const rows = await db.recetario.findMany({ where: { status: "published" }, include: { versions: { where: { state: "published" } } } });
  return rows
    .sort((a, b) => {
      const ra = a.featuredRank ?? Number.POSITIVE_INFINITY;
      const rb = b.featuredRank ?? Number.POSITIVE_INFINITY;
      if (ra !== rb) return ra - rb;
      return (b.versions[0]?.publishedAt?.getTime() ?? 0) - (a.versions[0]?.publishedAt?.getTime() ?? 0);
    })
    .flatMap((r) => toRecetario(r) ?? []);
}

/** Los `count` primeros del catálogo: lo que sale en la portada. */
export async function getFeatured(count = 3): Promise<Recetario[]> {
  return (await getCatalog()).slice(0, count);
}

export async function getRecetario(slug: string): Promise<Recetario | null> {
  return (await getCatalog()).find((r) => r.slug === slug) ?? null;
}
