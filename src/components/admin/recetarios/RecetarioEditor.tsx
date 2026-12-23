"use client";

import Link from "next/link";

import { FormSkeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";

import { DraftEditor } from "./DraftEditor";
import { PublishedDetails } from "./PublishedDetails";
import { PublishedActions } from "./RecetarioActions";
import { statusBadge, usd } from "./status";
import { useAdminRecetario } from "./useAdminRecetarios";

/** Editor de un recetario: cabecera con estado y acciones del publicado, y el borrador en pasos. */
export function RecetarioEditor({ id }: { id: string }) {
  const { data: r, error, reload } = useAdminRecetario(id);

  if (error) return <p role="alert" className="text-magenta">No se ha podido cargar el recetario. <Link href="/admin/recetarios" className="font-semibold underline">Volver a la lista</Link></p>;
  if (!r) return <FormSkeleton fields={4} label="Cargando recetario…" />;

  const badge = statusBadge(r);
  const shown = r.draft ?? r.published;
  return (
    <div className="grid gap-5">
      <section className="card p-5 sm:p-7">
        <Link href="/admin/recetarios" className="text-sm font-semibold text-cobalt underline underline-offset-2">
          ← Todos los recetarios
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-h3 font-bold text-cobalt">{shown?.content.title || "Recetario sin título"}</h2>
            <p className="text-sm text-ink-soft">
              /recetarios/{r.slug} · versión {shown?.version} · {usd(shown?.content.usd ?? null)}
              {r.status === "published" ? (
                <>
                  {" · "}
                  <Link href={`/recetarios/${r.slug}`} className="font-semibold text-cobalt underline underline-offset-2">Ver en la web</Link>
                </>
              ) : null}
            </p>
          </div>
          <span className={cn("rounded-full px-3 py-1 text-[0.8rem] font-semibold", badge.tone)}>{badge.label}</span>
        </div>
        {r.published ? (
          <div className="mt-5">
            <PublishedActions r={r} onChanged={() => void reload()} />
          </div>
        ) : null}
        {r.published && !r.draft ? (
          <p className="mt-4 text-[0.95rem] text-ink-soft">
            Esta versión es definitiva y no se puede editar. Para cambiar el contenido, el precio o el PDF, crea una versión nueva: la publicada seguirá visible hasta que publiques la nueva.
          </p>
        ) : null}
      </section>

      {r.published && !r.draft ? (
        <section aria-labelledby="publicada-title" className="card p-5 sm:p-7">
          <h2 id="publicada-title" className="mb-5 text-h3 font-bold text-cobalt">
            Versión publicada
          </h2>
          <PublishedDetails v={r.published} />
        </section>
      ) : null}

      {r.draft ? <DraftEditor key={r.draft.id} r={r} onChanged={() => void reload()} /> : null}

      {r.published && r.draft ? (
        <details className="card p-5 sm:p-7">
          <summary className="cursor-pointer text-h3 font-bold text-cobalt">Ver la versión publicada (v{r.published.version})</summary>
          <div className="mt-5">
            <PublishedDetails v={r.published} />
          </div>
        </details>
      ) : null}
    </div>
  );
}
