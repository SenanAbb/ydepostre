"use client";

import { useId, useState, type FormEvent } from "react";

import { announceLibraryChange } from "@/components/account/useLibrary";
import { announceUserNotificationsChange } from "@/components/account/useUserUnread";
import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/FormError";
import { Modal } from "@/components/ui/Modal";
import { useNotice } from "@/components/ui/Notice";
import { fmtUsd } from "@/lib/format";
import { MANUAL_METHODS, METHOD_LABELS } from "@/lib/currency";
import type { Recetario } from "@/lib/content";

const MAX_BYTES = 4 * 1024 * 1024;
const field = "mt-1.5 w-full rounded-full border-2 border-ink/20 bg-field px-5 py-3 text-ink";

/**
 * «Ya pagué por otro medio»: el usuario declara cómo pagó (Pago Móvil, Zelle…), adjunta el comprobante y lo envía a revisión.
 * El tipo y el tamaño se vuelven a comprobar en el servidor; aquí solo se evita subir algo que seguro se va a rechazar.
 */
export function UnlockRequestModal({ r, open, onClose }: { r: Recetario; open: boolean; onClose: () => void }) {
  const id = useId();
  const { notify } = useNotice();
  const [method, setMethod] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function pick(f: File | null) {
    setError(null);
    if (f && f.size > MAX_BYTES) {
      setFile(null);
      return setError("El comprobante pesa demasiado (máximo 4 MB).");
    }
    setFile(f);
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!file) return setError("Adjunta el comprobante del pago.");
    setBusy(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    form.set("proof", file);
    try {
      const res = await fetch(`/api/recetarios/${r.slug}/unlock-request`, { method: "POST", body: form });
      const data = (await res.json().catch(() => ({}))) as { message?: string };
      if (!res.ok) throw new Error(data.message ?? "No hemos podido enviar tu solicitud.");
    } catch (err) {
      setBusy(false);
      return setError(err instanceof Error && err.message !== "Failed to fetch" ? err.message : "No hemos podido conectar. Inténtalo de nuevo en un momento.");
    }
    setBusy(false);
    announceLibraryChange();
    announceUserNotificationsChange();
    notify({ message: "¡Solicitud enviada! Revisaremos tu comprobante y te avisaremos.", duration: 8000 });
    setMethod("");
    setFile(null);
    onClose();
  }

  return (
    <Modal open={open} onClose={() => !busy && onClose()} labelledBy={`${id}-title`}>
      <h2 id={`${id}-title`} className="text-h3">Ya pagué «{r.title}»</h2>
      <p className="mt-2 text-ink-soft">Si pagaste fuera de la web ({fmtUsd(r.usd)}), sube el comprobante y lo revisamos. Cuando lo aprobemos te llegará un aviso y un correo.</p>

      <form onSubmit={submit} className="mt-4 grid gap-4">
        <div>
          <label htmlFor={`${id}-method`} className="block px-1 text-sm font-semibold text-cobalt">¿Cómo pagaste?</label>
          <select id={`${id}-method`} name="method" required value={method} onChange={(e) => setMethod(e.target.value)} className={field}>
            <option value="" disabled>Elige una opción</option>
            {MANUAL_METHODS.map((m) => <option key={m} value={m}>{METHOD_LABELS[m]}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-ref`} className="block px-1 text-sm font-semibold text-cobalt">Referencia o nº de operación (opcional)</label>
          <input id={`${id}-ref`} name="reference" maxLength={80} autoComplete="off" className={field} />
        </div>
        <div>
          <label htmlFor={`${id}-proof`} className="block px-1 text-sm font-semibold text-cobalt">Comprobante</label>
          <input
            id={`${id}-proof`}
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            required
            onChange={(e) => pick(e.target.files?.[0] ?? null)}
            className="mt-1.5 block min-h-12 w-full rounded-3xl border-2 border-dashed border-ink/30 bg-field px-4 py-3 text-sm text-ink file:mr-3 file:min-h-9 file:rounded-full file:border-0 file:bg-cobalt file:px-4 file:font-semibold file:text-crema-50"
          />
          <p className="mt-1 px-2 text-[0.85rem] text-ink-soft">Captura o foto (JPG, PNG, WebP) o PDF, de hasta 4 MB.</p>
        </div>
        <div>
          <label htmlFor={`${id}-note`} className="block px-1 text-sm font-semibold text-cobalt">Nota (opcional)</label>
          <textarea id={`${id}-note`} name="note" rows={3} maxLength={500} className="mt-1.5 w-full rounded-3xl border-2 border-ink/20 bg-field px-5 py-3 text-ink" />
        </div>
        <FormError message={error} />
        <Button type="submit" variant="sell" size="lg" className="w-full" disabled={busy || !method || !file}>
          {busy ? "Enviando…" : "Enviar para revisión"}
        </Button>
        <Button variant="ghost" className="w-full" onClick={onClose} disabled={busy}>Cancelar</Button>
      </form>
    </Modal>
  );
}
