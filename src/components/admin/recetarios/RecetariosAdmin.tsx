"use client";

import { ListSkeleton } from "@/components/ui/Skeleton";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { FormError } from "@/components/ui/FormError";
import { sendJson } from "@/lib/api-client";

import { AdminPageHeader } from "../ui";
import { RecetariosTable } from "./RecetariosTable";
import { useAdminRecetarios } from "./useAdminRecetarios";

/** Lista de recetarios y alta de uno nuevo (solo pide el título: el resto se completa en el editor). */
export function RecetariosAdmin() {
  const { data, error } = useAdminRecetarios();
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

      <div className="mt-5" aria-live="polite">
        {error ? (
          <p role="alert" className="panel px-5 py-8 text-center text-magenta">No se han podido cargar los recetarios.</p>
        ) : !data ? (
          <ListSkeleton rows={3} label="Cargando recetarios…" />
        ) : data.length === 0 ? (
          <p className="panel px-5 py-10 text-center text-ink-soft">Aún no hay recetarios. Crea el primero arriba.</p>
        ) : (
          <RecetariosTable recetarios={data} />
        )}
      </div>
    </section>
  );
}
