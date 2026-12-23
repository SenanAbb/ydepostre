import type { MetadataRoute } from "next";

import { RECETARIOS } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";

/** Fecha de la última revisión del contenido (se actualiza al publicar cambios reales, no en cada build). */
const LAST_REVIEW = new Date("2026-12-23");

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl("/"), lastModified: LAST_REVIEW, changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/recetarios"), lastModified: LAST_REVIEW, changeFrequency: "weekly", priority: 0.9 },
    ...RECETARIOS.map((r) => ({
      url: absoluteUrl(`/recetarios/${r.slug}`),
      lastModified: LAST_REVIEW,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
