"use client";

import { useId, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useNotice } from "@/components/ui/Notice";
import { cn } from "@/lib/cn";

import { useDeletionRequests, type DeletionRequest } from "./useDeletionRequests";

const STATUS = {
  pending: { label: "Pendiente", tone: "bg-gold-300/40 text-cobalt-900" },
  completed: { label: "Eliminada", tone: "bg-cobalt/10 text-cobalt" },
  rejected: { label: "Rechazada", tone: "bg-magenta/10 text-magenta" },
  cancelled: { label: "Cancelada por la usuaria", tone: "bg-ink/10 text-ink-soft" },
} as const;

const fmt = (iso: string) => new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" });
const who = (r: DeletionRequest) => (r.user ? `${r.user.name} ${r.user.lastName1} ${r.user.lastName2}`.trim() : "Cuenta anonimizada");

type Target = { request: DeletionRequest; action: "complete" | "reject" };

/** Cola de solicitudes de eliminación (RGPD art. 17): revisar, anonimizar la cuenta o rechazar con motivo. */
export function DeletionRequests() {
  const { requests, error, reload } = useDeletionRequests();
  const { notify } = useNotice();
  const titleId = useId();
  const [target, setTarget] = useState<Target | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  function open(request: DeletionRequest, action: Target["action"]) {
    setTarget({ request, action });
    setNote("");
    setFormError(null);
  }

  async function confirm() {
    if (!target) return;
    setBusy(true);
    setFormError(null);
    try {
      const res = await fetch(`/api/admin/deletion-requests/${target.request.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(target.action === "reject" ? { action: "reject", note } : { action: "complete" }),
      });
      const body = (await res.json()) as { message?: string };
      if (!res.ok) return setFormError(body.message ?? "No se ha podido resolver la solicitud.");
      setTarget(null);
      notify({ message: target.action === "complete" ? "Cuenta anonimizada y usuaria avisada." : "Solicitud rechazada y usuaria avisada." });
      await reload();
    } catch {
      setFormError("No hemos podido conectar. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  const pending = requests?.filter((r) => r.status === "pending") ?? [];
  const resolved = requests?.filter((r) => r.status !== "pending") ?? [];

  return (
    <div className="grid gap-6">
      <section aria-labelledby="deletion-title" className="card p-5 sm:p-7">
        <h2 id="deletion-title" className="text-h3 font-bold text-cobalt">
          Solicitudes de eliminación
        </h2>
        <p className="mt-1.5 text-[0.95rem] text-ink-soft">
          Hay <strong>30 días</strong> para resolverlas (RGPD). Al eliminar se borran los datos personales y se conservan, anónimos, los pedidos y pagos.
        </p>

        <div className="mt-5">
          {error ? (
            <p role="alert" className="text-magenta">
              No hemos podido cargar las solicitudes.
            </p>
          ) : requests === null ? (
            <div aria-hidden="true" className="min-h-24" />
          ) : pending.length === 0 ? (
            <p className="rounded-2xl bg-rosa-200/50 p-4 text-cobalt">No hay solicitudes pendientes. ¡Todo al día!</p>
          ) : (
            <ul className="grid gap-3">
              {pending.map((r) => (
                <li key={r.id} className="rounded-2xl border border-ink/10 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                    <div className="min-w-0">
                      <p className="font-bold text-cobalt">{who(r)}</p>
                      <p className="break-all text-sm text-ink-soft">{r.user?.email}</p>
                    </div>
                    <p className={cn("rounded-full px-3 py-1 text-[0.85rem] font-semibold", (r.daysLeft ?? 99) <= 7 ? "bg-magenta/10 text-magenta" : STATUS.pending.tone)}>
                      {r.daysLeft !== null && r.daysLeft < 0 ? `Plazo vencido hace ${-r.daysLeft} d` : `Quedan ${r.daysLeft} d`}
                    </p>
                  </div>
                  <p className="mt-1 text-sm text-ink-soft">Solicitada el {fmt(r.requestedAt)}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button variant="sell" onClick={() => open(r, "complete")}>
                      Eliminar datos
                    </Button>
                    <Button variant="ghost" onClick={() => open(r, "reject")}>
                      Rechazar
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {resolved.length ? (
        <section aria-labelledby="resolved-title" className="card p-5 sm:p-7">
          <h2 id="resolved-title" className="text-h3 font-bold text-cobalt">
            Historial
          </h2>
          <ul className="mt-4 divide-y divide-ink/10">
            {resolved.map((r) => (
              <li key={r.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="min-w-0 font-semibold text-cobalt">{who(r)}</p>
                  <p className={cn("rounded-full px-3 py-0.5 text-[0.8rem] font-semibold", STATUS[r.status].tone)}>{STATUS[r.status].label}</p>
                </div>
                <p className="text-sm text-ink-soft">
                  Pedida el {fmt(r.requestedAt)}
                  {r.resolvedAt ? ` · resuelta el ${fmt(r.resolvedAt)}` : ""}
                  {r.resolvedBy ? ` por ${r.resolvedBy}` : ""}
                </p>
                {r.note ? <p className="mt-1 text-sm text-ink-soft">Motivo: {r.note}</p> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <Modal open={target !== null} onClose={() => !busy && setTarget(null)} labelledBy={titleId}>
        {target ? (
          <>
            <h2 id={titleId} className="text-h3">
              {target.action === "complete" ? "Eliminar los datos de esta cuenta" : "Rechazar la solicitud"}
            </h2>
            <p className="mt-2 text-ink-soft">
              {target.action === "complete" ? (
                <>
                  Se borrarán el nombre, apellidos, correo, teléfono y contraseña de <strong>{who(target.request)}</strong>. Los pedidos y pagos se conservan anónimos. <strong>No se puede deshacer.</strong>
                </>
              ) : (
                <>
                  Se avisará a <strong>{who(target.request)}</strong> por correo con el motivo. Su cuenta seguirá suspendida y podrá reactivarla.
                </>
              )}
            </p>
            {target.action === "reject" ? (
              <label className="mt-4 block text-sm font-semibold text-cobalt">
                Motivo (lo verá la usuaria)
                <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={500} className="mt-1.5 w-full rounded-2xl border-2 border-ink/20 bg-white px-4 py-3 font-normal text-ink" />
              </label>
            ) : null}
            {formError ? (
              <p role="alert" className="mt-3 text-sm font-semibold text-magenta">
                {formError}
              </p>
            ) : null}
            <div className="mt-6 flex flex-wrap gap-2">
              <Button variant="sell" disabled={busy || (target.action === "reject" && note.trim().length < 3)} onClick={confirm}>
                {busy ? "Procesando…" : target.action === "complete" ? "Sí, eliminar los datos" : "Rechazar y avisar"}
              </Button>
              <Button variant="ghost" disabled={busy} onClick={() => setTarget(null)}>
                Cancelar
              </Button>
            </div>
          </>
        ) : null}
      </Modal>
    </div>
  );
}
