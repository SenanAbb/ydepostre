"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";

import { AdminPageHeader, Pill } from "./ui";
import { DeletionResolveModal, type ResolveTarget } from "./DeletionResolveModal";
import { useDeletionRequests, type DeletionRequest } from "./useDeletionRequests";

const STATUS = {
  pending: { label: "Pendiente", tone: "bg-gold-300/40 text-cobalt-900" },
  completed: { label: "Eliminada", tone: "bg-cobalt/10 text-cobalt" },
  rejected: { label: "Rechazada", tone: "bg-magenta/10 text-magenta" },
  cancelled: { label: "Cancelada por el usuario", tone: "bg-ink/10 text-ink-soft" },
} as const;

const fmt = (iso: string) => new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" });
const who = (r: DeletionRequest) => (r.user ? `${r.user.name} ${r.user.lastName1} ${r.user.lastName2}`.trim() : "Cuenta anonimizada");

/** Cola de solicitudes de eliminación (RGPD art. 17): revisar, anonimizar la cuenta o rechazar con motivo. */
export function DeletionRequests() {
  const { requests, error, reload } = useDeletionRequests();
  const [target, setTarget] = useState<ResolveTarget | null>(null);

  const open = (r: DeletionRequest, action: ResolveTarget["action"]) => setTarget({ requestId: r.id, who: who(r), action });

  const pending = requests?.filter((r) => r.status === "pending") ?? [];
  const resolved = requests?.filter((r) => r.status !== "pending") ?? [];

  return (
    <div className="grid gap-6">
      <section aria-labelledby="deletion-title">
        <AdminPageHeader
          id="deletion-title"
          title={
            <>
              Solicitudes de eliminación
              {pending.length ? <span className="tnum inline-grid min-w-7 place-items-center rounded-full bg-magenta px-2 text-sm leading-7 text-white">{pending.length}</span> : null}
            </>
          }
          description={
            <>
              Hay <strong>30 días</strong> para resolverlas (RGPD). Al eliminar se borran los datos personales y se conservan, anónimos, los pedidos y pagos.
            </>
          }
        />

        <div>
          {error ? (
            <p role="alert" className="panel px-5 py-8 text-center text-magenta">
              No hemos podido cargar las solicitudes.
            </p>
          ) : requests === null ? (
            <ListSkeleton rows={2} label="Cargando solicitudes…" />
          ) : pending.length === 0 ? (
            <p className="panel px-5 py-10 text-center text-ink-soft">No hay solicitudes pendientes. ¡Todo al día!</p>
          ) : (
            <ul className="grid gap-3 lg:grid-cols-2">
              {pending.map((r) => (
                <li key={r.id} className="panel p-4 sm:p-5">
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
        <section aria-labelledby="resolved-title">
          <h2 id="resolved-title" className="mb-3 text-lg font-bold text-cobalt">
            Historial
          </h2>
          <ul className="panel divide-y divide-ink/10 overflow-hidden">
            {resolved.map((r) => (
              <li key={r.id} className="px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="min-w-0 font-semibold text-cobalt">{who(r)}</p>
                  <Pill tone={STATUS[r.status].tone}>{STATUS[r.status].label}</Pill>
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

      <DeletionResolveModal
        target={target}
        onClose={() => setTarget(null)}
        onDone={() => {
          setTarget(null);
          void reload();
        }}
      />
    </div>
  );
}
