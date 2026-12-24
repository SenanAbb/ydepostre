import Image from "next/image";
import Link from "next/link";

import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import type { AdminRecetario } from "@/lib/recetarios/dto";

import { statusBadge, usd } from "./status";

/** Llega como texto (JSON) aunque el tipo del servidor sea Date. */
const date = (iso: Date | string) => new Date(iso).toLocaleDateString("es", { day: "numeric", month: "short", year: "2-digit" });

const th = "px-3 py-3.5 first:px-5 text-left text-xs font-bold uppercase tracking-wider text-ink-soft";
/** Celda: en móvil va apilada con su etiqueta (`data-label`); desde `md`, es una columna normal. */
const td = "flex items-center justify-between gap-3 before:text-xs before:font-bold before:uppercase before:tracking-wider before:text-ink-soft before:content-[attr(data-label)] @min-[44rem]:table-cell @min-[44rem]:px-3 @min-[44rem]:py-3.5 @min-[44rem]:align-middle @min-[44rem]:before:content-none";

/**
 * Tabla de recetarios. Desde `md` es una tabla con columnas, cabecera y filas separadas; en móvil cada recetario es una
 * tarjeta con sus datos etiquetados y las acciones al pie.
 */
export function RecetariosTable({ recetarios }: { recetarios: AdminRecetario[] }) {
  return (
    <div className="@container">
      <div className="overflow-hidden rounded-2xl @min-[44rem]:panel">
      <table className="block w-full @min-[44rem]:table">
        <caption className="sr-only">Recetarios</caption>
        <thead className="hidden bg-ink/5 @min-[44rem]:table-header-group">
          <tr>
            <th scope="col" className={th}>Recetario</th>
            <th scope="col" className={th}>Estado</th>
            <th scope="col" className={th}>Precio</th>
            <th scope="col" className={th}>Cambios</th>
            <th scope="col" className={cn(th, "text-right")}>Acciones</th>
          </tr>
        </thead>
        <tbody className="grid gap-3 @min-[44rem]:table-row-group @min-[44rem]:divide-y @min-[44rem]:divide-ink/10">
          {recetarios.map((r) => {
            const badge = statusBadge(r);
            const v = r.draft ?? r.published;
            const title = v?.content.title || "Recetario sin título";
            return (
              <tr key={r.id} className="grid gap-2.5 rounded-2xl border border-ink/12 bg-crema-50 p-4 transition-colors @min-[44rem]:table-row @min-[44rem]:rounded-none @min-[44rem]:border-0 @min-[44rem]:bg-transparent @min-[44rem]:p-0 [@media(hover:hover)]:@min-[44rem]:hover:bg-ink/5">
                <td className="flex items-center gap-3 @min-[44rem]:table-cell @min-[44rem]:px-3 @min-[44rem]:py-3.5 @min-[44rem]:align-middle">
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="relative h-14 w-10 shrink-0 overflow-hidden rounded-md border border-ink/10 bg-rosa-200/50">
                      {v?.coverUrl ? <Image src={v.coverUrl} alt="" fill unoptimized className="object-cover" /> : null}
                    </span>
                    <span className="min-w-0">
                      {v?.content.premium ? (
                        <span className="mb-0.5 block text-[0.65rem] font-bold uppercase leading-none tracking-wider text-gold-600">★ Premium</span>
                      ) : null}
                      <Link href={`/admin/recetarios/${r.id}`} className="block truncate font-bold text-cobalt hover:underline">
                        {title}
                      </Link>
                      <span className="block truncate text-sm text-ink-soft">/{r.slug}</span>
                      {r.published && r.draft ? <span className="block text-xs font-semibold text-magenta">Borrador abierto (versión {r.draft.version})</span> : null}
                    </span>
                  </span>
                </td>
                <td data-label="Estado" className={td}>
                  <span className="grid justify-items-end gap-1 @min-[44rem]:justify-items-start">
                    <span className={cn("whitespace-nowrap rounded-full px-3 py-1 text-[0.8rem] font-semibold", badge.tone)}>{badge.label}</span>
                    {r.featuredRank ? <span className="text-xs text-ink-soft">Portada nº {r.featuredRank}</span> : null}
                  </span>
                </td>
                <td data-label="Precio" className={cn(td, "font-semibold text-ink")}>{usd(v?.content.usd ?? null)}</td>
                <td data-label="Cambios" className={td}>
                  <span className="whitespace-nowrap text-sm text-ink-soft">{date(r.updatedAt)}</span>
                </td>
                <td className="flex flex-wrap items-center gap-2 border-t border-ink/10 pt-3 @min-[44rem]:table-cell @min-[44rem]:border-0 @min-[44rem]:px-3 @min-[44rem]:py-3.5 @min-[44rem]:text-right @min-[44rem]:align-middle">
                  <ButtonLink href={`/admin/recetarios/${r.id}`} variant="primary" size="md" className="@min-[44rem]:min-h-10 @min-[44rem]:px-5 @min-[44rem]:py-2">
                    {r.draft ? "Editar" : "Abrir"}
                  </ButtonLink>
                  {r.status === "published" ? (
                    <ButtonLink href={`/recetarios/${r.slug}`} variant="ghost" size="md" className="@min-[44rem]:ml-2 @min-[44rem]:min-h-10 @min-[44rem]:px-5 @min-[44rem]:py-2">
                      Ver web
                    </ButtonLink>
                  ) : null}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      </div>
    </div>
  );
}
