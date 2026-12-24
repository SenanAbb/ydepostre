"use client";

import { useId, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/FormError";
import { Modal } from "@/components/ui/Modal";

type Props = {
  open: boolean;
  title: string;
  description: ReactNode;
  /** Etiqueta del campo del motivo. */
  label: string;
  confirmLabel: string;
  onClose: () => void;
  /** Hace la acción con el motivo; devuelve el mensaje de error o `null` si salió bien (entonces se cierra solo). */
  onConfirm: (reason: string) => Promise<string | null>;
};

/** Confirmación con un motivo obligatorio (rechazar un desbloqueo, retirar un acceso). El motivo lo verá el usuario. */
export function ReasonModal({ open, title, description, label, confirmLabel, onClose, onConfirm }: Props) {
  const id = useId();
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const valid = reason.trim().length >= 3;

  async function submit() {
    setBusy(true);
    setError(null);
    const err = await onConfirm(reason.trim());
    setBusy(false);
    if (err) return setError(err);
    setReason("");
    onClose();
  }

  return (
    <Modal open={open} onClose={() => !busy && onClose()} labelledBy={`${id}-title`}>
      <h2 id={`${id}-title`} className="text-h3">{title}</h2>
      <p className="mt-2 text-ink-soft">{description}</p>
      <label htmlFor={`${id}-reason`} className="mt-4 block px-1 text-sm font-semibold text-cobalt">{label}</label>
      <textarea
        id={`${id}-reason`}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        maxLength={500}
        rows={4}
        className="mt-1.5 w-full rounded-3xl border-2 border-ink/20 bg-field px-5 py-3 text-ink"
      />
      <p className="mt-1 px-2 text-right text-xs text-ink-soft">{reason.length}/500</p>
      <FormError message={error} />
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="sell" disabled={busy || !valid} onClick={submit}>
          {busy ? "Guardando…" : confirmLabel}
        </Button>
        <Button variant="ghost" disabled={busy} onClick={onClose}>
          Cancelar
        </Button>
      </div>
    </Modal>
  );
}
