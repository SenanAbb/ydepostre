import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageTransition } from "@/components/motion/PageTransition";
import { RecetarioDetail } from "@/components/recetario/RecetarioDetail";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, recetarioSchema } from "@/components/seo/schema";
import { RESENAS } from "@/lib/content";
import { getCatalog, getRecetario } from "@/lib/recetarios/catalog";

type Params = { slug: string };

/**
 * Con Cache Components `generateStaticParams` debe devolver al menos una ruta. Sin recetarios publicados se devuelve
 * "_" (que acaba en 404); los recetarios que se publiquen después se generan al pedirlos (`dynamicParams`).
 */
export async function generateStaticParams(): Promise<Params[]> {
  const slugs = (await getCatalog()).map((r) => ({ slug: r.slug }));
  return slugs.length ? slugs : [{ slug: "_" }];
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const r = await getRecetario(slug);
  if (!r) return {};
  const title = `Recetario de ${r.title} en PDF`;
  const path = `/recetarios/${r.slug}`;
  return {
    title,
    description: r.blurb,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      title,
      description: r.blurb,
      url: path,
      images: [{ url: r.cover.src, width: r.cover.width, height: r.cover.height, alt: `Portada del recetario de ${r.title}` }],
    },
    twitter: { card: "summary_large_image", title, description: r.blurb, images: [r.cover.src] },
  };
}

/**
 * Pantalla del recetario: la misma para el catálogo y para Mis recetarios. Quien no lo tiene ve una vista previa
 * (qué hay dentro, páginas de muestra, reseñas) y compra; quien lo tiene, descarga.
 * Los datos salen de la base de datos (versión publicada, ya procesada). PENDIENTE DE BACK: acceso verificado en servidor.
 */
export default function RecetarioPage({ params }: { params: Promise<Params> }) {
  // `params` se lee dentro de <Suspense>: el armazón (cabecera y fondo) sale al instante y el recetario llega después.
  return (
    <Suspense fallback={<main id="contenido" data-surface="crema" className="min-h-svh" aria-busy="true" />}>
      <RecetarioView params={params} />
    </Suspense>
  );
}

async function RecetarioView({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const [r, catalog] = await Promise.all([getRecetario(slug), getCatalog()]);
  if (!r) notFound();

  const reviews = RESENAS.filter((x) => r.reviewed.includes(x.dessert));
  const others = catalog.filter((x) => x.slug !== slug);

  return (
    <PageTransition>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Inicio", path: "/" },
            { name: "Recetarios", path: "/recetarios" },
            { name: `Recetario de ${r.title}`, path: `/recetarios/${r.slug}` },
          ]),
          recetarioSchema(r),
        ]}
      />
      <RecetarioDetail r={r} reviews={reviews} others={others} />
    </PageTransition>
  );
}
