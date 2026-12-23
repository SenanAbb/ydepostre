import type { Recetario } from "@/lib/content";
import { absoluteUrl, SITE, WHATSAPP } from "@/lib/site";

/** Organización y sitio: se emiten en toda la web (una sola vez, desde el layout). */
export function siteSchema() {
  return [
    {
      "@context": "https://schema.org",
      "@type": ["Organization", "Bakery"],
      "@id": absoluteUrl("/#organization"),
      name: SITE.name,
      url: SITE.url,
      logo: absoluteUrl("/icons/icon-512.png"),
      sameAs: SITE.sameAs,
      description: SITE.description,
      // Sin calle ni teléfono hasta que la clienta los facilite (PLACEHOLDER-PROD); la ciudad ya sitúa el negocio.
      address: {
        "@type": "PostalAddress",
        addressLocality: SITE.place.city,
        addressRegion: SITE.place.region,
        addressCountry: SITE.place.countryCode,
      },
      areaServed: SITE.areaServed.map((c) => ({ "@type": "Country", name: c })),
      ...(WHATSAPP.number
        ? { contactPoint: { "@type": "ContactPoint", contactType: "customer service", telephone: `+${WHATSAPP.number}`, availableLanguage: "es" } }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": absoluteUrl("/#website"),
      url: SITE.url,
      name: SITE.name,
      inLanguage: SITE.lang,
      publisher: { "@id": absoluteUrl("/#organization") },
    },
  ];
}

/** Migas de pan: ayudan a Google a entender la jerarquía y se muestran en los resultados. */
export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  };
}

/**
 * Producto digital (recetario en PDF) con su oferta en USD.
 * Sin `aggregateRating`: la valoración actual es de ejemplo (PLACEHOLDER-PROD) y publicar valoraciones falsas en
 * datos estructurados va contra las normas de Google. Se añade cuando haya reseñas reales verificables.
 */
export function recetarioSchema(r: Recetario) {
  const path = `/recetarios/${r.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": absoluteUrl(`${path}#product`),
    name: `Recetario de ${r.title}`,
    description: r.blurb,
    image: [absoluteUrl(r.cover.src)],
    url: absoluteUrl(path),
    category: "Recetarios de repostería",
    brand: { "@type": "Brand", name: SITE.name },
    offers: {
      "@type": "Offer",
      url: absoluteUrl(path),
      priceCurrency: "USD",
      price: r.usd.toFixed(2),
      availability: "https://schema.org/InStock",
    },
  };
}

/** Listado del catálogo: lista ordenada de productos con su URL. */
export function catalogSchema(items: Pick<Recetario, "slug" | "title">[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((r, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `Recetario de ${r.title}`,
      url: absoluteUrl(`/recetarios/${r.slug}`),
    })),
  };
}
