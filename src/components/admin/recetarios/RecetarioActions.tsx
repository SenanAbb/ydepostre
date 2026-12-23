"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { TextField } from "@/components/ui/Field";
import { FormError } from "@/components/ui/FormError";
import { useNotice } from "@/components/ui/Notice";
import { sendJson } from "@/lib/api-client";
import type { AdminRecetario } from "@/lib/recetarios/dto";

/** Cambios sobre un recetario (`PATCH`): ocupado, error y aviso de éxito en un solo sitio. Devuelve si salió bien. */
export function useRecetarioAction(id: string, onChanged: () => void) {
  const { notify } = useNotice();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(body: object, done: string): Promise<boolean> {
    setBusy(true);
    setError(null);
    const res = await sendJson(`/api/admin/recetarios/${id}`, body, "PATCH");
    setBusy(false);
    if (!res.ok) {
      setError(res.data.message ?? "No se ha podido hacer el cambio.");
      return false;
    }
    notify({ message: done });
    onChanged();
    return true;
  }
  return { run, busy, error };
}

/** Acciones de un recetario ya publicado: versión nueva, archivar o volver a publicar, y orden en la portada. */
export function PublishedActions({ r, onChanged }: { r: AdminRecetario; onChanged: () => void }) {
  const { run, busy, error } = useRecetarioAction(r.id, onChanged);
  const [archiving, setArchiving] = useState(false);
  const archived = r.status === "archived";

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {!r.draft ? (
          <Button variant="primary" disabled={busy} onClick={() => run({ newVersion: true }, "Borrador de la versión nueva creado.")}>
            Crear versión nueva
          </Button>
        ) : (
          <DiscardDraft r={r} onChanged={onChanged} />
        )}
        <Button variant="ghost" disabled={busy} onClick={() => (archived ? run({ archived: false }, "Recetario visible otra vez en el catálogo.") : setArchiving(true))}>
          {archived ? "Volver a publicar" : "Archivar"}
        </Button>
        {r.status === "published" ? (
          <label className="flex items-center gap-2 text-sm font-semibold text-cobalt">
            Portada
            <select
              className="min-h-11 rounded-full border-2 border-ink/20 bg-field px-4 font-normal text-ink"
              value={r.featuredRank ?? ""}
              disabled={busy}
              onChange={(e) => run({ featuredRank: e.target.value ? Number(e.target.value) : null }, "Orden de la portada actualizado.")}
            >
              <option value="">No destacado</option>
              {[1, 2, 3].map((n) => (
                <option key={n} value={n}>
                  Posición {n}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>
      <FormError message={error} />
      {archived ? <HardDelete r={r} /> : null}
      <ConfirmDialog
        open={archiving}
        title="Archivar el recetario"
        confirmLabel="Archivar"
        busy={busy}
        onCancel={() => setArchiving(false)}
        onConfirm={async () => {
          await run({ archived: true }, "Recetario archivado.");
          setArchiving(false);
        }}
      >
        Dejará de verse en el catálogo y en la portada. Quien ya lo compró conserva el acceso. Podrás volver a publicarlo.
      </ConfirmDialog>
    </div>
  );
}

/** Borrar un recetario que nunca se publicó (con su borrador, PDF e imágenes). Va aparte y al final para no pulsarlo sin querer. */
export function DeleteDraft({ id }: { id: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    setBusy(true);
    const res = await fetch(`/api/admin/recetarios/${id}`, { method: "DELETE" });
    if (res.ok) return router.push("/admin/recetarios");
    setBusy(false);
    setOpen(false);
    setError(((await res.json().catch(() => null)) as { message?: string } | null)?.message ?? "No se ha podido borrar.");
  }

  return (
    <div className="grid justify-items-start gap-2">
      <Button variant="ghost" className="text-magenta" onClick={() => setOpen(true)}>
        Borrar este recetario
      </Button>
      <FormError message={error} />
      <ConfirmDialog open={open} title="Borrar el recetario" confirmLabel="Sí, borrar" tone="sell" busy={busy} onCancel={() => setOpen(false)} onConfirm={remove}>
        Se borrarán el borrador, el PDF y las imágenes. No se puede deshacer.
      </ConfirmDialog>
    </div>
  );
}

/** Descarta el borrador de un recetario ya publicado: la versión publicada queda intacta. */
export function DiscardDraft({ r, onChanged }: { r: AdminRecetario; onChanged: () => void }) {
  const { run, busy, error } = useRecetarioAction(r.id, onChanged);
  const [open, setOpen] = useState(false);
  return (
    <div className="grid justify-items-start gap-2">
      <Button variant="ghost" className="text-magenta" disabled={busy} onClick={() => setOpen(true)}>
        Descartar borrador
      </Button>
      <FormError message={error} />
      <ConfirmDialog
        open={open}
        title="Descartar el borrador"
        confirmLabel="Sí, descartar"
        tone="sell"
        busy={busy}
        onCancel={() => setOpen(false)}
        onConfirm={async () => {
          await run({ discardDraft: true }, "Borrador descartado: sigue la versión publicada.");
          setOpen(false);
        }}
      >
        Se perderán los cambios de este borrador (y el PDF o las imágenes que hayas subido en él). La versión publicada no se toca y sigue visible.
      </ConfirmDialog>
    </div>
  );
}

/** Borrado definitivo de un recetario archivado: se confirma escribiendo su título. No se puede deshacer. */
function HardDelete({ r }: { r: AdminRecetario }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<string | null>(null);
  const title = r.published?.content.title ?? "";
  const matches = title !== "" && typed.trim() === title;

  async function remove() {
    setBusy(true);
    setError(null);
    const res = await sendJson(`/api/admin/recetarios/${r.id}`, { confirmTitle: typed }, "DELETE");
    if (res.ok) return router.push("/admin/recetarios");
    setBusy(false);
    setError((res.data as { message?: string }).message ?? "No se ha podido borrar.");
  }

  return (
    <div className="grid justify-items-start gap-2">
      <Button variant="ghost" className="text-magenta" onClick={() => setOpen(true)}>
        Borrar definitivamente
      </Button>
      <ConfirmDialog
        open={open}
        title="Borrar definitivamente"
        confirmLabel="Borrar para siempre"
        tone="sell"
        busy={busy || !matches}
        onCancel={() => { setOpen(false); setTyped(""); setError(null); }}
        onConfirm={remove}
      >
        <p>
          Se borrarán todas las versiones, el PDF y las imágenes de «{title}». <strong>No se puede deshacer.</strong> Escribe el título exacto para confirmar.
        </p>
        <div className="mt-3">
          <TextField label="Título del recetario" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
        </div>
        <FormError message={error} />
      </ConfirmDialog>
    </div>
  );
}
