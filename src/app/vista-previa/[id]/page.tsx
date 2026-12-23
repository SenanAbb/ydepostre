import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { PreviewBar } from "@/components/admin/recetarios/PreviewBar";
import { RecetarioDetail } from "@/components/recetario/RecetarioDetail";
import { isAdmin } from "@/lib/auth/roles";
import { getSessionUser } from "@/lib/auth/session";
import { RESENAS } from "@/lib/content";
import { db } from "@/lib/db";
import { getCatalog, versionToRecetario } from "@/lib/recetarios/catalog";

/** Vista previa de un borrador: solo para el equipo (el proxy ya responde 404 al resto; aquí se repite) y fuera de buscadores. */
export const metadata: Metadata = { title: "Vista previa del recetario", robots: { index: false, follow: false }, referrer: "no-referrer" };

/** Con Cache Components hace falta al menos una ruta conocida; los id reales se resuelven al pedirlos. */
export function generateStaticParams() {
  return [{ id: "_" }];
}

export default function VistaPreviaPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<main id="contenido" data-surface="crema" className="min-h-svh" aria-busy="true" />}>
      <Preview params={params} />
    </Suspense>
  );
}

async function Preview({ params }: { params: Promise<{ id: string }> }) {
  // Depende de quién mira (sesión, y la caducidad usa la hora): nunca se prerenderiza.
  await connection();
  const [{ id }, user] = await Promise.all([params, getSessionUser()]);
  if (!user || !isAdmin(user.role) || !/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const row = await db.recetario.findUnique({ where: { id }, include: { versions: { where: { state: "draft" } } } });
  const draft = row?.versions[0];
  if (!row || !draft) notFound();

  const r = versionToRecetario(row.slug, draft);
  // Sin portada procesada o sin precio no hay nada que revisar: de vuelta al editor, que dice qué falta.
  if (!r) redirect(`/admin/recetarios/${id}`);

  const catalog = await getCatalog();
  return (
    <>
      <RecetarioDetail r={r} reviews={RESENAS.filter((x) => r.reviewed.includes(x.dessert))} others={catalog.filter((x) => x.slug !== r.slug)} preview />
      <PreviewBar recetarioId={id} slug={row.slug} version={draft.version} />
    </>
  );
}
