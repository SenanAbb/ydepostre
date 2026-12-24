"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { FormError } from "@/components/ui/FormError";
import { sendJson } from "@/lib/api-client";

import { AdminPageHeader, FilterPanel } from "../ui";
import { Pager } from "@/components/ui/Pager";
import { RecetariosTable } from "./RecetariosTable";
import { useAdminRecetariosPage } from "./useAdminRecetarios";

/** Lista de recetarios y alta de uno nuevo (solo pide el título: el resto se completa en el editor). */
export function RecetariosAdmin() {
  const [draft, setDraft] = useState({ q: "", status: "" });
  const [filters, setFilters] = useState({ q: "", status: "" });
  const [page, setPage] = useState(1);
  const { data, error } = useAdminRecetariosPage({ ...filters, page });
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const active = (filters.q ? 1 : 0) + (filters.status ? 1 : 0);
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function create(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFormError(null);
    const res = await sendJson<{ id: string }>("/api/admin/recetarios", { title });
    setBusy(false); // esta pantalla se conserva al navegar: si no se libera, al volver el botón seguiría en «Creando…»
    if (res.ok && res.data.id) {
      setTitle("");
      return router.push(`/admin/recetarios/${res.data.id}`);
    }
    setFormError(res.data.message ?? "No se ha podido crear el recetario.");
  }

  return (
    <section aria-labelledby="recetarios-admin-title">
      <AdminPageHeader id="recetarios-admin-title" title="Recetarios" description="Crea, edita y publica los recetarios. Los destacados salen primero en la portada." />

      <form onSubmit={create} className="panel flex flex-wrap items-start gap-3 p-4 sm:p-5">
        <div className="min-w-0 flex-1 basis-56">
          <TextField label="Título del recetario nuevo" name="title" maxLength={120} placeholder="Ej.: Quesillos" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <Button type="submit" variant="sell" className="mt-8" disabled={busy || !title.trim()}>
          {busy ? "Creando…" : "Crear recetario"}
        </Button>
      </form>
      <FormError message={formError} />

      <div className="mt-5">
        <FilterPanel activeCount={active}>
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              setFilters({ ...draft, q: draft.q.trim() });
              setPage(1);
            }}
            className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto_auto] lg:items-end"
          >
            <TextField label="Recetario" name="q" type="search" placeholder="Título o dirección" maxLength={80} value={draft.q} onChange={(e) => setDraft({ ...draft, q: e.target.value })} />
            <label className="text-sm font-semibold text-cobalt">
              <span className="mb-1.5 block px-1">Estado</span>
              <select className="min-h-12 w-full rounded-full border-2 border-ink/20 bg-field px-5 text-ink" value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })}>
                <option value="">Todos</option>
                <option value="published">Publicados</option>
                <option value="draft">Borradores</option>
                <option value="archived">Archivados</option>
              </select>
            </label>
            <Button type="submit" variant="primary">Buscar</Button>
            <Button
              variant="ghost"
              disabled={!active && !draft.q && !draft.status}
              onClick={() => {
                setDraft({ q: "", status: "" });
                setFilters({ q: "", status: "" });
                setPage(1);
              }}
            >
              Quitar filtros
            </Button>
          </form>
        </FilterPanel>

        {data ? (
          <p className="tnum mb-3 text-sm text-ink-soft">
            {data.total} recetario{data.total === 1 ? "" : "s"}
            {active ? " con estos filtros" : ""} · página {page} de {pages}
          </p>
        ) : null}
        <div aria-live="polite">
          <RecetariosTable
            recetarios={data?.recetarios}
            loading={!data && !error}
            error={error ? "No se han podido cargar los recetarios." : null}
            empty={active ? "No hay recetarios con estos filtros." : "Aún no hay recetarios. Crea el primero arriba."}
          />
          {data ? <Pager page={page} pages={pages} onPage={setPage} /> : null}
        </div>
      </div>
    </section>
  );
}
