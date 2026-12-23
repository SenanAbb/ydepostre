import type { Metadata } from "next";

import { RecetarioCard } from "@/components/sections/Recetarios";
import { PageShell } from "@/components/ui/PageShell";
import { RECETARIOS } from "@/lib/content";

export const metadata: Metadata = { title: "Catálogo de recetarios" };

/** Catálogo. PENDIENTE: filtros, orden y buscador cuando haya más recetarios. */
export default function CatalogoPage() {
  return (
    <PageShell
      eyebrow="La colección"
      title={<>Todos los <span className="script">recetarios</span></>}
      lead="Recetas de siempre, ordenadas con cariño. Descárgalas al instante en PDF."
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {RECETARIOS.map((r, i) => (
          <RecetarioCard key={r.slug} r={r} index={i} />
        ))}
      </div>
    </PageShell>
  );
}
