"use client";

import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { FileIcon } from "@/components/ui/Icons";
import { ListSkeleton } from "@/components/ui/Skeleton";
import type { Recetario } from "@/lib/content";

import { OwnedRecetarioCard } from "./OwnedRecetarioCard";
import { accessDate, accessVia, useLibrary } from "./useLibrary";

/** Biblioteca real del usuario: los recetarios con acceso (compra confirmada o desbloqueo). */
export function MyRecetarios({ catalog }: { catalog: Recetario[] }) {
  const library = useLibrary();
  if (!library) return <ListSkeleton rows={2} label="Cargando tus recetarios…" />;

  const owned = library.flatMap((i) => {
    const r = catalog.find((x) => x.slug === i.slug);
    return r ? [{ r, via: accessVia(i), date: accessDate(i.grantedAt) }] : [];
  });

  if (!owned.length) {
    return (
      <EmptyState
        icon={<FileIcon className="size-8" />}
        title="Aún no tienes recetarios"
        text="Cuando compres uno, o te lo activemos, aparecerá aquí."
      >
        <ButtonLink href="/recetarios" variant="sell" size="lg">
          Ver el catálogo
        </ButtonLink>
      </EmptyState>
    );
  }

  return (
    <div className="fade-in mx-auto grid max-w-3xl gap-4">
      {owned.map(({ r, via, date }) => (
        <OwnedRecetarioCard key={r.slug} r={r} date={date} status={{ kind: "ready", via }} />
      ))}
    </div>
  );
}
