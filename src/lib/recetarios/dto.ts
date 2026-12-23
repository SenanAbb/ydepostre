import "server-only";

import type { Recetario, RecetarioVersion } from "@/generated/prisma/client";
import { storage } from "@/lib/storage";

import type { Content, VersionAssets } from "./schema";

const url = (key: string | undefined) => (key ? storage().publicUrl(key) : null);

/** Versión tal como la ve el panel de administración (las claves de almacenamiento se convierten en URLs de vista previa). */
export function versionDto(v: RecetarioVersion) {
  const assets = v.assets as VersionAssets | null;
  const content: Content = {
    title: v.title,
    blurb: v.blurb,
    summary: v.summary,
    premium: v.premium,
    usd: v.usd === null ? null : Number(v.usd),
    oldUsd: v.oldUsd === null ? null : Number(v.oldUsd),
    highlights: v.highlights as Content["highlights"],
    inside: v.inside as Content["inside"],
    includes: v.includes as Content["includes"],
    reviewed: v.reviewed as Content["reviewed"],
  };
  return {
    id: v.id,
    version: v.version,
    state: v.state,
    content,
    hasPdf: v.pdfKey !== null,
    pdfMB: v.pdfBytes === null ? null : Math.round((Number(v.pdfBytes) / 1e6) * 10) / 10,
    pageCount: v.pageCount,
    samplePages: v.samplePages,
    processing: v.processing,
    processingError: v.processingError,
    coverUrl: url(assets?.cover?.key),
    heroUrl: url(assets?.hero?.key),
    autoHeroUrl: url(assets?.heroAuto?.key),
    publishedAt: v.publishedAt,
    updatedAt: v.updatedAt,
  };
}

export type RecetarioWithVersions = Recetario & { versions: RecetarioVersion[] };

/** Recetario completo para el panel: su borrador y su versión publicada (cada una puede no existir). */
export function recetarioDto(r: RecetarioWithVersions) {
  const draft = r.versions.find((v) => v.state === "draft");
  const published = r.versions.find((v) => v.state === "published");
  return {
    id: r.id,
    slug: r.slug,
    status: r.status,
    featuredRank: r.featuredRank,
    draft: draft ? versionDto(draft) : null,
    published: published ? versionDto(published) : null,
    updatedAt: r.updatedAt,
  };
}
export type AdminRecetario = ReturnType<typeof recetarioDto>;
