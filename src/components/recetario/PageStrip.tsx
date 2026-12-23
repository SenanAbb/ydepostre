"use client";

import Image from "next/image";
import { useState } from "react";

import { Modal } from "@/components/ui/Modal";
import { LockIcon } from "@/components/ui/Icons";
import type { PreviewPage, Recetario } from "@/lib/content";

import { useAccess } from "./useAccess";

/**
 * "Hojea el recetario": las páginas de muestra se ven nítidas (y se abren en grande); el resto son miniaturas
 * ya desenfocadas desde el origen (nunca con CSS, o el contenido de pago se vería desde el inspector) con un candado.
 */
function PageStrip({ title, pages }: { title: string; pages: PreviewPage[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const page = open === null ? null : pages[open];

  return (
    <>
      <ul className="-mx-(--gutter) flex snap-x snap-mandatory gap-3 overflow-x-auto px-(--gutter) pb-4 [scrollbar-width:thin] scroll-px-(--gutter) lg:mx-0 lg:px-0 lg:scroll-px-0" aria-label={`Páginas de ${title}`}>
        {pages.map((p, i) => (
          <li key={p.src} className="w-[40vw] max-w-[11rem] shrink-0 snap-start sm:w-40">
            {p.locked ? (
              <div className="relative aspect-[596/842] overflow-hidden rounded-xl bg-rosa-200 shadow-[var(--shadow-card)]">
                <Image src={p.src} alt="" width={p.width} height={p.height} unoptimized className="size-full object-cover" />
                <span className="absolute inset-0 grid place-items-center bg-cobalt-900/10">
                  <span className="grid size-10 place-items-center rounded-full bg-crema-50 text-cobalt shadow-sm">
                    <LockIcon className="size-5" />
                    <span className="sr-only">Página del recetario completo, bloqueada</span>
                  </span>
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setOpen(i)}
                aria-label={`Ver la página ${i + 1} en grande`}
                className="relative block aspect-[596/842] w-full cursor-pointer overflow-hidden rounded-xl bg-rosa-200 shadow-[var(--shadow-card)] transition-transform active:scale-[0.98] [@media(hover:hover)]:hover:scale-[1.02]"
              >
                <Image src={p.src} alt={`Página ${i + 1} de ${title}`} width={p.width} height={p.height} unoptimized className="size-full object-cover" />
              </button>
            )}
            <p className="mt-2 text-center text-xs text-ink-soft">{i + 1}</p>
          </li>
        ))}
      </ul>

      <Modal open={open !== null} onClose={() => setOpen(null)} labelledBy="page-title" className="max-w-[34rem]">
        <h2 id="page-title" className="sr-only">
          Página {open !== null ? open + 1 : ""} de {title}
        </h2>
        {page ? (
          <Image src={page.src} alt={`Página ${open! + 1} de ${title}`} width={page.width} height={page.height} unoptimized className="mx-auto h-auto max-h-[78svh] w-auto rounded-xl" />
        ) : null}
      </Modal>
    </>
  );
}

/**
 * Sección "Hojea el recetario". Solo para quien aún no tiene acceso: quien ya lo tiene dispone del PDF completo.
 * PENDIENTE DE BACK: las miniaturas se generan al publicar el recetario desde el admin.
 */
export function PagesSection({ r }: { r: Recetario }) {
  const access = useAccess(r.slug);
  if (access.kind === "ready" || access.kind === "loading") return null;
  const open = r.pages.filter((p) => !p.locked).length;
  return (
    <section aria-labelledby="hojea-title" className="mt-12 md:mt-14">
      <h2 id="hojea-title" className="text-h3">
        Hojea el <span className="script">recetario</span>
      </h2>
      <p className="mt-2 mb-6 text-ink-soft">
        Te enseño {open} de sus {r.pages.length} páginas. El resto es para quien se lo lleva.
      </p>
      <PageStrip title={r.title} pages={r.pages} />
    </section>
  );
}
