"use client";

import { useId, useState } from "react";

import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/FormError";
import { Modal } from "@/components/ui/Modal";
import { useNotice } from "@/components/ui/Notice";
import { sendJson } from "@/lib/api-client";

import { announceDeletionChange } from "./deletion-events";

export type ResolveTarget = { requestId: string; who: string; action: "complete" | "reject" };

/** Confirmación para resolver una solicitud de eliminación: anonimizar la cuenta o rechazarla con un motivo que verá el usuario. */
export function DeletionResolveModal({ target, onClose, onDone }: { target: ResolveTarget | null; onClose: () => void; onDone: () => void }) {
  const { notify } = useNotice();
  const titleId = useId();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    if (!target) return;
    setBusy(true);
    setError(null);
    const res = await sendJson(`/api/admin/deletion-requests/${target.requestId}`, target.action === "reject" ? { action: "reject", note } : { action: "complete" });
    setBusy(false);
    if (!res.ok) return setError(res.data.message ?? "No se ha podido resolver la solicitud.");
    notify({ message: target.action === "complete" ? "Cuenta anonimizada y usuario avisado." : "Solicitud rechazada y usuario avisado." });
    setNote("");
    announceDeletionChange();
    onDone();
  }

  return (
    <Modal open={target !== null} onClose={() => !busy && onClose()} labelledBy={titleId}>
      {target ? (
        <>
          <h2 id={titleId} className="text-h3">
            {target.action === "complete" ? "Eliminar los datos de esta cuenta" : "Rechazar la solicitud"}
          </h2>
          <p className="mt-2 text-ink-soft">
            {target.action === "complete" ? (
              <>
                Se borrarán el nombre, apellidos, correo, teléfono y contraseña de <strong>{target.who}</strong>. Los pedidos y pagos se conservan anónimos. <strong>No se puede deshacer.</strong>
              </>
            ) : (
              <>
                <strong>{target.who}</strong> verá el motivo en la app (Mi cuenta → Zona de peligro) y por correo. Su cuenta seguirá suspendida y podrá reactivarla.
              </>
            )}
          </p>
          {target.action === "reject" ? (
            <label className="mt-4 block text-sm font-semibold text-cobalt">
              Motivo (lo verá el usuario)
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={500} className="mt-1.5 w-full rounded-2xl border-2 border-ink/20 bg-field px-4 py-3 font-normal text-ink" />
            </label>
          ) : null}
          <FormError message={error} />
          <div className="mt-6 flex flex-wrap gap-2">
            <Button variant="sell" disabled={busy || (target.action === "reject" && note.trim().length < 3)} onClick={confirm}>
              {busy ? "Procesando…" : target.action === "complete" ? "Sí, eliminar los datos" : "Rechazar y avisar"}
            </Button>
            <Button variant="ghost" disabled={busy} onClick={onClose}>
              Cancelar
            </Button>
          </div>
        </>
      ) : null}
    </Modal>
  );
}
