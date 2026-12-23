"use client";

import { useSession } from "@/components/auth/SessionProvider";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { FileIcon } from "@/components/ui/Icons";
import { MY_RECETARIOS, type Recetario } from "@/lib/content";

import { OwnedRecetarioCard } from "./OwnedRecetarioCard";

/** Biblioteca del usuario. Sin back: los usuarios de prueba ven una biblioteca de ejemplo (PLACEHOLDER-PROD). */
export function MyRecetarios({ catalog }: { catalog: Recetario[] }) {
  const { user } = useSession();
  const owned = user
    ? (MY_RECETARIOS[user.email] ?? []).flatMap((m) => {
        const r = catalog.find((x) => x.slug === m.slug);
        return r ? [{ ...m, r }] : [];
      })
    : [];

  if (!owned.length) {
    return (
      <EmptyState
        icon={<FileIcon className="size-8" />}
        title="Aún no tienes recetarios"
        text="Cuando compres uno, o te lo activemos, aparecerá aquí con el estado de tu pago."
      >
        <ButtonLink href="/recetarios" variant="sell" size="lg">
          Ver el catálogo
        </ButtonLink>
      </EmptyState>
    );
  }

  return (
    <div data-placeholder className="mx-auto grid max-w-3xl gap-4">
      {owned.map(({ slug, r, date, status }) => (
        <OwnedRecetarioCard key={slug} r={r} date={date} status={status} />
      ))}
    </div>
  );
}
