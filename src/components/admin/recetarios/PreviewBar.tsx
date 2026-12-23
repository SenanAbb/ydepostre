"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ButtonLink, Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FormError } from "@/components/ui/FormError";

import { useRecetarioAction } from "./RecetarioActions";

/**
 * Barra fija de la vista previa de un borrador: recuerda que aún no es público y ofrece volver a editar o publicar.
 * Publicar es la última confirmación: el contenido queda congelado.
 */
export function PreviewBar({ recetarioId, slug, version }: { recetarioId: string; slug: string; version: number }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const { run, busy, error } = useRecetarioAction(recetarioId, () => router.push(`/admin/recetarios/${recetarioId}`));

  return (
    <>
      <div className="fixed inset-x-3 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-30 mx-auto max-w-3xl lg:bottom-4">
        <div className="rounded-3xl bg-cobalt-900 p-3 text-on-cobalt shadow-lift sm:flex sm:items-center sm:gap-3 sm:rounded-full sm:py-2.5 sm:pl-6 sm:pr-2.5">
          <p role="status" className="mb-2 min-w-0 flex-1 text-sm leading-snug sm:mb-0">
            <strong className="block text-gold-300">Vista previa · versión {version}</strong>
            <span className="text-on-cobalt/85">Así lo verá la gente en /recetarios/{slug}. Aún no es público.</span>
          </p>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <ButtonLink href={`/admin/recetarios/${recetarioId}`} variant="ghost" className="!bg-crema-50 !text-cobalt">
              Seguir editando
            </ButtonLink>
            <Button variant="sell" disabled={busy} onClick={() => setConfirming(true)}>
              Publicar
            </Button>
          </div>
        </div>
        <FormError message={error} />
      </div>

      <ConfirmDialog
        open={confirming}
        title="Publicar este recetario"
        confirmLabel="Sí, publicar"
        tone="sell"
        busy={busy}
        onCancel={() => setConfirming(false)}
        onConfirm={async () => {
          const ok = await run({ publish: true }, "¡Recetario publicado!");
          if (!ok) setConfirming(false);
        }}
      >
        Quedará visible en el catálogo y su contenido <strong>ya no se podrá editar</strong>: para cambiar algo crearás una versión nueva.{" "}
        <Link href={`/admin/recetarios/${recetarioId}`} className="font-semibold text-cobalt underline underline-offset-2">
          Volver a editar
        </Link>
      </ConfirmDialog>
    </>
  );
}
