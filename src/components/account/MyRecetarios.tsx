"use client";

import { useState } from "react";

import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterPanel } from "@/components/ui/FilterPanel";
import { FileIcon } from "@/components/ui/Icons";
import { Pager } from "@/components/ui/Pager";
import { ListSkeleton } from "@/components/ui/Skeleton";
import type { Recetario } from "@/lib/content";

import { OwnedRecetarioCard } from "./OwnedRecetarioCard";
import { accessDate, accessVia, useLibrary } from "./useLibrary";

const PAGE_SIZE = 6;
const field = "min-h-12 w-full rounded-full border-2 border-ink/20 bg-field px-5 text-ink";

/**
 * Biblioteca real del usuario: los recetarios con acceso (compra confirmada o desbloqueo), con caja de filtros (título y cómo llegó)
 * y paginación. La biblioteca ya viaja entera desde el servidor (es del propio usuario), así que filtra y pagina en el cliente.
 */
export function MyRecetarios({ catalog }: { catalog: Recetario[] }) {
  const library = useLibrary();
  const [q, setQ] = useState("");
  const [source, setSource] = useState("");
  const [page, setPage] = useState(1);
  if (!library) return <ListSkeleton rows={2} label="Cargando tus recetarios…" />;

  const owned = library.flatMap((i) => {
    const r = catalog.find((x) => x.slug === i.slug);
    return r ? [{ r, via: accessVia(i), date: accessDate(i.grantedAt), source: i.source }] : [];
  });

  if (!owned.length) {
    return (
      <EmptyState icon={<FileIcon className="size-8" />} title="Aún no tienes recetarios" text="Cuando compres uno, o te lo activemos, aparecerá aquí.">
        <ButtonLink href="/recetarios" variant="sell" size="lg">
          Ver el catálogo
        </ButtonLink>
      </EmptyState>
    );
  }

  const term = q.trim().toLowerCase();
  const filtered = owned.filter((o) => (!term || o.r.title.toLowerCase().includes(term)) && (!source || o.source === source));
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const shown = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const active = (q.trim() ? 1 : 0) + (source ? 1 : 0);

  return (
    <div className="fade-in mx-auto max-w-3xl">
      <FilterPanel activeCount={active}>
        <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5">
          <label className="text-sm font-semibold text-cobalt">
            <span className="mb-1.5 block px-1">Recetario</span>
            <input type="search" className={field} placeholder="Título" maxLength={80} value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
          </label>
          <label className="text-sm font-semibold text-cobalt">
            <span className="mb-1.5 block px-1">Cómo lo conseguiste</span>
            <select className={field} value={source} onChange={(e) => { setSource(e.target.value); setPage(1); }}>
              <option value="">Todos</option>
              <option value="purchase">Comprados</option>
              <option value="manual">Activados por la tienda</option>
            </select>
          </label>
        </div>
      </FilterPanel>

      <p className="tnum mb-3 text-sm text-ink-soft" aria-live="polite">
        {filtered.length} recetario{filtered.length === 1 ? "" : "s"}
        {active ? " con estos filtros" : ""} · página {current} de {pages}
      </p>
      {shown.length === 0 ? (
        <p className="panel px-5 py-10 text-center text-ink-soft">No tienes recetarios con estos filtros.</p>
      ) : (
        <div className="grid gap-4">
          {shown.map(({ r, via, date }) => (
            <OwnedRecetarioCard key={r.slug} r={r} date={date} status={{ kind: "ready", via }} />
          ))}
        </div>
      )}
      <Pager page={current} pages={pages} onPage={setPage} />
    </div>
  );
}
