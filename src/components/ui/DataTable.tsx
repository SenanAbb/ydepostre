import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

import { ListSkeleton } from "./Skeleton";

/**
 * Definición de una columna.
 * - `header`: texto de la cabecera (en móvil también es la etiqueta de la celda, salvo `label`).
 * - `cell`: qué se pinta para cada fila.
 * - `primary`: celda principal (sin etiqueta, ocupa el ancho entero en la tarjeta móvil; suele ser la primera).
 * - `actions`: celda de acciones (en móvil va al pie de la tarjeta con un filo; en escritorio, alineada a la derecha).
 * - `align`: alineación en escritorio; en móvil las celdas con etiqueta llevan el valor a la derecha.
 * - `label`: etiqueta distinta en móvil (`false` = sin etiqueta); `srHeader`: cabecera solo para lectores de pantalla.
 * - `cellClassName`: clases extra de la celda (p. ej. `tnum`, `font-bold`).
 */
export type Column<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  primary?: boolean;
  actions?: boolean;
  align?: "left" | "right";
  label?: string | false;
  srHeader?: boolean;
  cellClassName?: string;
};

type Props<T> = {
  columns: readonly Column<T>[];
  rows: readonly T[] | null | undefined;
  getKey: (row: T) => string;
  /** Nombre accesible de la tabla (se lee, no se ve). */
  caption: string;
  /** Ancho del CONTENEDOR (no de la pantalla) desde el que se muestra como tabla; por debajo, una tarjeta por fila. `sm` = 40 rem (pocas columnas), `lg` = 56 rem (muchas). */
  breakpoint?: "sm" | "lg";
  /** `true` mientras carga: se pinta un esqueleto con la forma de la lista. */
  loading?: boolean;
  loadingLabel?: string;
  /** Mensaje de error: sustituye a la tabla. */
  error?: string | null;
  /** Qué enseñar si no hay filas. */
  empty?: ReactNode;
  /** Clases extra por fila (p. ej. resaltar las no leídas). */
  rowClassName?: (row: T) => string | undefined;
  className?: string;
};

/** Clases de estructura por punto de corte. Van escritas enteras (Tailwind no ve las que se construyen al vuelo). */
const BP = {
  sm: {
    box: "@min-[40rem]:panel",
    table: "@min-[40rem]:table",
    thead: "@min-[40rem]:table-header-group",
    tbody: "@min-[40rem]:table-row-group @min-[40rem]:divide-y @min-[40rem]:divide-rosa-200/70",
    tr: "@min-[40rem]:table-row @min-[40rem]:rounded-none @min-[40rem]:border-0 @min-[40rem]:bg-crema-50 @min-[40rem]:even:bg-rosa-200/30 @min-[40rem]:p-0 [@media(hover:hover)]:@min-[40rem]:hover:bg-rosa-200/60",
    td: "@min-[40rem]:table-cell @min-[40rem]:px-3 @min-[40rem]:py-3.5 @min-[40rem]:align-middle @min-[40rem]:first:px-5 @min-[40rem]:last:px-5 @min-[40rem]:before:content-none @min-[40rem]:text-left",
    right: "@min-[40rem]:text-right",
    inner: "@min-[40rem]:text-left",
    footer: "@min-[40rem]:border-0 @min-[40rem]:pt-3.5",
    flatCell: "@min-[40rem]:table-cell",
  },
  lg: {
    box: "@min-[56rem]:panel",
    table: "@min-[56rem]:table",
    thead: "@min-[56rem]:table-header-group",
    tbody: "@min-[56rem]:table-row-group @min-[56rem]:divide-y @min-[56rem]:divide-rosa-200/70",
    tr: "@min-[56rem]:table-row @min-[56rem]:rounded-none @min-[56rem]:border-0 @min-[56rem]:bg-crema-50 @min-[56rem]:even:bg-rosa-200/30 @min-[56rem]:p-0 [@media(hover:hover)]:@min-[56rem]:hover:bg-rosa-200/60",
    td: "@min-[56rem]:table-cell @min-[56rem]:px-3 @min-[56rem]:py-3.5 @min-[56rem]:align-middle @min-[56rem]:first:px-5 @min-[56rem]:last:px-5 @min-[56rem]:before:content-none @min-[56rem]:text-left",
    right: "@min-[56rem]:text-right",
    inner: "@min-[56rem]:text-left",
    footer: "@min-[56rem]:border-0 @min-[56rem]:pt-3.5",
    flatCell: "@min-[56rem]:table-cell",
  },
} as const;

/**
 * Tabla común del sitio: la MISMA tabla en todas partes (cabecera sobria, filas alternas con un tinte rosa de marca muy suave, hover, estados de carga/error/vacío).
 * Por encima del ancho de corte es una tabla con columnas; por debajo, cada fila es una tarjeta con sus datos etiquetados y las
 * acciones al pie (sin scroll horizontal). Se personaliza con las columnas (`Column`), el punto de corte y `rowClassName`.
 */
export function DataTable<T>({ columns, rows, getKey, caption, breakpoint = "sm", loading, loadingLabel = "Cargando…", error, empty, rowClassName, className }: Props<T>) {
  const bp = BP[breakpoint];

  if (error) return <p role="alert" className="panel px-5 py-8 text-center text-magenta">{error}</p>;
  if (loading || !rows) return <ListSkeleton rows={4} label={loadingLabel} />;
  if (rows.length === 0) return <div className="panel px-5 py-12 text-center text-ink-soft">{empty ?? "No hay nada que mostrar."}</div>;

  return (
    <div className={cn("@container", className)}>
      <div className={cn("overflow-hidden", bp.box)}>
        <table className={cn("block w-full", bp.table)}>
          <caption className="sr-only">{caption}</caption>
          <thead className={cn("hidden border-b border-rosa-200 bg-rosa-200/60", bp.thead)}>
            <tr>
              {columns.map((c) => (
                <th key={c.key} scope="col" className={cn("px-3 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-cobalt first:px-5 last:px-5", (c.align === "right" || c.actions) && "text-right")}>
                  {c.srHeader ? <span className="sr-only">{c.header}</span> : c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className={cn("grid gap-3", bp.tbody)}>
            {rows.map((row) => (
              <tr key={getKey(row)} className={cn("grid gap-2.5 rounded-2xl border border-ink/12 bg-crema-50 p-4 transition-colors", bp.tr, rowClassName?.(row))}>
                {columns.map((c) => {
                  const label = c.label === undefined ? c.header : c.label;
                  const right = c.align === "right" || c.actions;
                  if (c.primary) {
                    return (
                      <td key={c.key} className={cn("flex items-center gap-3", bp.td, c.cellClassName)}>
                        <div className="min-w-0">{c.cell(row)}</div>
                      </td>
                    );
                  }
                  if (c.actions) {
                    return (
                      <td key={c.key} className={cn("flex flex-wrap items-center gap-2 border-t border-ink/10 pt-3", bp.td, bp.footer, bp.right, c.cellClassName)}>
                        {c.cell(row)}
                      </td>
                    );
                  }
                  return (
                    <td
                      key={c.key}
                      data-label={label || undefined}
                      className={cn(
                        "flex items-start justify-between gap-3 before:shrink-0 before:text-xs before:font-bold before:uppercase before:leading-5 before:tracking-wider before:text-ink-soft before:content-[attr(data-label)]",
                        bp.td,
                        right && bp.right,
                        c.cellClassName,
                      )}
                    >
                      <div className={cn("min-w-0 text-right", bp.inner, right && bp.right)}>{c.cell(row)}</div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
