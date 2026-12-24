"use client";

import { useLibrary } from "@/components/account/useLibrary";
import { ButtonLink } from "@/components/ui/Button";
import { CheckIcon } from "@/components/ui/Icons";
import { Price } from "@/components/ui/Price";

/** Insignia «Ya es tuyo» sobre la portada de una tarjeta, solo si el usuario tiene ese recetario. */
export function OwnedBadge({ slug }: { slug: string }) {
  const owned = useLibrary()?.some((i) => i.slug === slug);
  if (!owned) return null;
  return (
    <span className="fade-in absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-cobalt px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-crema-50 shadow-sm">
      <CheckIcon className="size-3.5" /> Ya es tuyo
    </span>
  );
}

/** Pie de la tarjeta: precio y «Ver recetario»; si ya es del usuario, en su lugar «Abrir mi recetario». */
export function CardFooter({ slug, title, usd, oldUsd }: { slug: string; title: string; usd: number; oldUsd?: number }) {
  const owned = useLibrary()?.some((i) => i.slug === slug);
  return (
    <div className="mt-5 flex flex-wrap items-end justify-between gap-x-3 gap-y-3 border-t border-ink/10 pt-4">
      {owned ? <p className="text-sm font-semibold text-cobalt">Ya lo tienes: descárgalo cuando quieras</p> : <Price usd={usd} oldUsd={oldUsd} />}
      <ButtonLink href={`/recetarios/${slug}`} variant={owned ? "primary" : "sell"} aria-label={`${owned ? "Abrir" : "Ver"} recetario ${title}`} className="grow sm:grow-0">
        {owned ? "Abrir mi recetario" : "Ver recetario"}
      </ButtonLink>
    </div>
  );
}
