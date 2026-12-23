"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/FormError";
import { UnsavedChangesGuard } from "@/components/ui/UnsavedChangesGuard";
import type { AdminRecetario } from "@/lib/recetarios/dto";
import { publishProblems } from "@/lib/recetarios/schema";

import { ContentForm, contentOf, initialForm, type FormState } from "./ContentForm";
import { HeroSection } from "./HeroSection";
import { PdfSection } from "./PdfSection";
import { DeleteDraft, useRecetarioAction } from "./RecetarioActions";
import { Step } from "./Step";

type Draft = NonNullable<AdminRecetario["draft"]>;

/** Qué paso arregla cada problema (los mensajes de PDF van al paso 1; el resto, al 2). */
const stepOf = (problem: string) => (/PDF/.test(problem) ? "paso-pdf" : "paso-datos");

/**
 * Editor del borrador en tres pasos (PDF → datos → sello) con una barra de acción fija abajo: guardar y publicar siempre a mano.
 * El contenido vive aquí para saber en vivo qué falta para publicar. Publicar guarda antes si hay cambios.
 */
export function DraftEditor({ r, onChanged }: { r: AdminRecetario; onChanged: () => void }) {
  const draft = r.draft as Draft;
  const [form, setForm] = useState<FormState>(() => initialForm(draft.content));
  const [dirty, setDirty] = useState(false);
  const router = useRouter();
  const [leavingToPreview, setLeavingToPreview] = useState(false);
  const { run, busy, error } = useRecetarioAction(r.id, onChanged);

  const content = contentOf(form);
  const problems = publishProblems({ ...content, processing: draft.processing, assets: draft.coverUrl, pdfKey: draft.hasPdf ? "pdf" : null });
  const pdfDone = !problems.some((p) => stepOf(p) === "paso-pdf");
  const dataDone = !problems.some((p) => stepOf(p) === "paso-datos");

  const change = (v: FormState) => {
    setForm(v);
    setDirty(true);
  };

  async function save() {
    const ok = await run({ content }, "Borrador guardado.");
    if (ok) setDirty(false);
    return ok;
  }

  /** Antes de publicar se revisa cómo quedará: guarda lo pendiente y abre la vista previa (allí está el botón de publicar). */
  async function preview() {
    if (dirty && !(await save())) return;
    setLeavingToPreview(true); // el aviso de «salir sin guardar» ya no aplica: todo está guardado
    router.push(`/vista-previa/${r.id}`);
  }

  return (
    <>
      <UnsavedChangesGuard dirty={dirty} />

      {problems.length ? (
        <section id="pendientes" aria-label="Lo que falta para publicar" className="rounded-3xl bg-gold-300/25 p-5 sm:p-6">
          <h2 className="text-base font-bold text-cobalt-900">Para publicar falta:</h2>
          <ul className="mt-2 grid gap-1.5 text-[0.95rem] text-ink">
            {problems.map((p) => (
              <li key={p}>
                <a href={`#${stepOf(p)}`} className="underline underline-offset-2">
                  {p}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p role="status" className="rounded-3xl bg-cobalt/10 p-5 font-semibold text-cobalt sm:p-6">
          ✓ Todo listo: ya puedes publicar este recetario.
        </p>
      )}

      <Step n={1} id="paso-pdf" title="El PDF" lead="Es lo que recibe quien compra. Al subirlo se generan solos la portada y las páginas de muestra." done={pdfDone}>
        <PdfSection recetarioId={r.id} draft={draft} onChanged={onChanged} />
      </Step>

      <Step n={2} id="paso-datos" title="Los datos" lead="Lo que se ve en la ficha y en el catálogo. Hasta que no guardes, nada de esto se pierde ni se publica." done={dataDone}>
        <ContentForm value={form} onChange={change} />
      </Step>

      <Step n={3} id="paso-sello" title="El sello del postre" lead="La foto redonda que se pone sobre la portada en el escaparate de la página de inicio." done={Boolean(draft.heroUrl)} optional>
        <HeroSection recetarioId={r.id} draft={draft} onChanged={onChanged} />
      </Step>

      {!r.published ? (
        <section aria-label="Zona delicada" className="px-1">
          <DeleteDraft id={r.id} />
        </section>
      ) : null}

      {/* Barra fija: en móvil queda por encima de la barra inferior de navegación. */}
      <div className="sticky bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-30 lg:bottom-4">
        <div className="rounded-3xl bg-crema-50 p-3 shadow-lift ring-1 ring-ink/10 sm:flex sm:items-center sm:gap-3 sm:rounded-full sm:py-2.5 sm:pl-6 sm:pr-2.5">
          <p role="status" className="mb-2 min-w-0 flex-1 text-sm font-semibold text-ink-soft sm:mb-0">
            {dirty ? "Cambios sin guardar" : problems.length ? `Faltan ${problems.length} ${problems.length === 1 ? "cosa" : "cosas"} para publicar` : "Borrador guardado y listo"}
            {problems.length ? (
              <a href="#pendientes" className="ml-2 font-bold text-cobalt underline underline-offset-2">
                Ver
              </a>
            ) : null}
          </p>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <Button variant="ghost" disabled={busy || !dirty} onClick={() => void save()}>
              {busy && dirty ? "Guardando…" : "Guardar"}
            </Button>
            <Button variant="sell" disabled={busy || leavingToPreview || problems.length > 0} onClick={() => void preview()}>
              {leavingToPreview ? "Abriendo…" : "Vista previa"}
            </Button>
          </div>
        </div>
        <FormError message={error} />
      </div>

    </>
  );
}
