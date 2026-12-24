import Image from "next/image";
import Link from "next/link";

import type { ReactNode } from "react";

import { ButtonLink } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { cn } from "@/lib/cn";
import type { AdminRecetario } from "@/lib/recetarios/dto";

import { statusBadge, usd } from "./status";

/** Llega como texto (JSON) aunque el tipo del servidor sea Date. */
const date = (iso: Date | string) => new Date(iso).toLocaleDateString("es", { day: "numeric", month: "short", year: "2-digit" });

const COLUMNS: Column<AdminRecetario>[] = [
  {
    key: "recetario",
    header: "Recetario",
    primary: true,
    cell: (r) => {
      const v = r.draft ?? r.published;
      const title = v?.content.title || "Recetario sin título";
      return (
        <span className="flex min-w-0 items-center gap-3">
          <span className="relative h-14 w-10 shrink-0 overflow-hidden rounded-md border border-ink/10 bg-rosa-200/50">
            {v?.coverUrl ? <Image src={v.coverUrl} alt="" fill unoptimized className="object-cover" /> : null}
          </span>
          <span className="min-w-0">
            {v?.content.premium ? <span className="mb-0.5 block text-[0.65rem] font-bold uppercase leading-none tracking-wider text-gold-600">★ Premium</span> : null}
            <Link href={`/admin/recetarios/${r.id}`} className="block truncate font-bold text-cobalt hover:underline">
              {title}
            </Link>
            <span className="block truncate text-sm text-ink-soft">/{r.slug}</span>
            {r.published && r.draft ? <span className="block text-xs font-semibold text-magenta">Borrador abierto (versión {r.draft.version})</span> : null}
          </span>
        </span>
      );
    },
  },
  {
    key: "status",
    header: "Estado",
    cell: (r) => {
      const badge = statusBadge(r);
      return (
        <span className="grid justify-items-end gap-1 @min-[40rem]:justify-items-start">
          <span className={cn("whitespace-nowrap rounded-full px-3 py-1 text-[0.8rem] font-semibold", badge.tone)}>{badge.label}</span>
          {r.featuredRank ? <span className="text-xs text-ink-soft">Portada nº {r.featuredRank}</span> : null}
        </span>
      );
    },
  },
  { key: "price", header: "Precio", cellClassName: "font-semibold text-ink", cell: (r) => usd((r.draft ?? r.published)?.content.usd ?? null) },
  { key: "updated", header: "Cambios", cellClassName: "text-sm text-ink-soft", cell: (r) => <span className="whitespace-nowrap">{date(r.updatedAt)}</span> },
  {
    key: "actions",
    header: "Acciones",
    actions: true,
    cell: (r) => (
      <>
        <ButtonLink href={`/admin/recetarios/${r.id}`} variant="primary" size="md" className="@min-[40rem]:min-h-10 @min-[40rem]:px-5 @min-[40rem]:py-2">
          {r.draft ? "Editar" : "Abrir"}
        </ButtonLink>
        {r.status === "published" ? (
          <ButtonLink href={`/recetarios/${r.slug}`} variant="ghost" size="md" className="@min-[40rem]:ml-2 @min-[40rem]:min-h-10 @min-[40rem]:px-5 @min-[40rem]:py-2">
            Ver web
          </ButtonLink>
        ) : null}
      </>
    ),
  },
];

/** Tabla de recetarios: la tabla común del sitio (`DataTable`) con sus columnas. */
export function RecetariosTable({ recetarios, loading, error, empty }: { recetarios: AdminRecetario[] | undefined; loading?: boolean; error?: string | null; empty?: ReactNode }) {
  return <DataTable caption="Recetarios" columns={COLUMNS} rows={recetarios} getKey={(r) => r.id} loading={loading} loadingLabel="Cargando recetarios…" error={error} empty={empty} />;
}
