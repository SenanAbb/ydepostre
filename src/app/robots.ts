import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/site";

/** Todo el sitio público es rastreable; las zonas de cuenta no tienen valor en buscadores (y además llevan noindex). */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/mi-cuenta", "/admin", "/mis-recetarios"] }],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
