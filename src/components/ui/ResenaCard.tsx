import Image from "next/image";

import { Reveal } from "@/components/motion/Reveal";
import type { Resena } from "@/lib/content";

import { Stars } from "./Stars";

/** Reseña de un postre (solo texto + miniatura del postre). PLACEHOLDER-PROD: las reales vienen del panel admin. */
export function ResenaCard({ r, index = 0 }: { r: Resena; index?: number }) {
  return (
    <Reveal as="figure" index={index} data-placeholder className="card flex h-full flex-col p-6 sm:p-7">
      <Stars value={5} />
      <blockquote className="mt-3 flex-1 leading-relaxed text-ink">“{r.text}”</blockquote>
      <figcaption className="mt-5 flex items-center gap-3">
        <span className="relative size-12 shrink-0 overflow-hidden rounded-full bg-rosa-200">
          <Image src={r.image} alt="" fill sizes="48px" className="object-cover" />
        </span>
        <span className="leading-tight">
          <span className="block font-semibold text-cobalt">{r.who}</span>
          <span className="text-[0.8rem] text-ink-soft">
            {r.dessert} · {r.date} · ✓ verificada
          </span>
        </span>
      </figcaption>
    </Reveal>
  );
}
