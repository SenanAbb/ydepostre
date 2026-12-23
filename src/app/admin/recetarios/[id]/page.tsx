import { FormSkeleton } from "@/components/ui/Skeleton";
import type { Metadata } from "next";
import { Suspense } from "react";

import { RecetarioEditor } from "@/components/admin/recetarios/RecetarioEditor";

export const metadata: Metadata = { title: "Editar recetario" };

/** Con Cache Components hace falta al menos una ruta conocida; los id reales se resuelven al pedirlos. */
export function generateStaticParams() {
  return [{ id: "_" }];
}

export default function EditarRecetarioPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<FormSkeleton fields={4} />}>
      <Editor params={params} />
    </Suspense>
  );
}

async function Editor({ params }: { params: Promise<{ id: string }> }) {
  return <RecetarioEditor id={(await params).id} />;
}
