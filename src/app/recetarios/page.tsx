import type { Metadata } from "next";

import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, catalogSchema } from "@/components/seo/schema";
import { RecetarioCard } from "@/components/sections/Recetarios";
import { PageShell } from "@/components/ui/PageShell";
import { RECETARIOS } from "@/lib/content";

const description =
  "Catálogo de recetarios en PDF de repostería artesanal: quesillos, cheesecakes, pan de jamón y más. Mira qué incluye cada uno antes de comprar.";

export const metadata: Metadata = {
  title: "Catálogo de recetarios de repostería en PDF",
  description,
  alternates: { canonical: "/recetarios" },
  openGraph: {
    title: "Catálogo de recetarios de repostería en PDF",
    description,
    url: "/recetarios",
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "¿Y de Postre? — recetarios de repostería artesanal" }],
  },
};

/** Catálogo. PENDIENTE: filtros, orden y buscador cuando haya más recetarios. */
export default function CatalogoPage() {
  return (
    <PageShell
      eyebrow="La colección"
      title={<>Todos los <span className="script">recetarios</span></>}
      lead="Recetas de siempre, ordenadas con cariño. Descárgalas al instante en PDF."
    >
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Inicio", path: "/" },
            { name: "Recetarios", path: "/recetarios" },
          ]),
          catalogSchema(RECETARIOS),
        ]}
      />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {RECETARIOS.map((r, i) => (
          <RecetarioCard key={r.slug} r={r} index={i} />
        ))}
      </div>
    </PageShell>
  );
}
