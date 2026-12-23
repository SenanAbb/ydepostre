import type { Metadata } from "next";

import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, catalogSchema } from "@/components/seo/schema";
import { RecetarioCard } from "@/components/sections/Recetarios";
import { PageShell } from "@/components/ui/PageShell";
import { getCatalog } from "@/lib/recetarios/catalog";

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
export default async function CatalogoPage() {
  const recetarios = await getCatalog();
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
          catalogSchema(recetarios),
        ]}
      />
      {recetarios.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {recetarios.map((r, i) => (
            <RecetarioCard key={r.slug} r={r} index={i} />
          ))}
        </div>
      ) : (
        <p className="rounded-2xl bg-rosa-200/50 p-6 text-center text-cobalt">Estamos preparando los primeros recetarios. ¡Vuelve muy pronto!</p>
      )}
    </PageShell>
  );
}
