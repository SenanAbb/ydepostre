"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { useNotice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import { sendJson } from "@/lib/api-client";
import { cn } from "@/lib/cn";
import type { UserAccessRow } from "@/lib/unlocks/service";

import { announceUnlocksChange } from "./admin-events";
import { ReasonModal } from "./ReasonModal";
import { useApiResource } from "./useApiResource";
import { Pill } from "./ui";

type Row = Omit<UserAccessRow, "since"> & { since: string | null };

const fmt = (iso: string) => new Date(iso).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" });

const STATE = {
  active: { label: "Tiene acceso", tone: "bg-cobalt/12 text-cobalt" },
  revoked: { label: "Acceso retirado", tone: "bg-magenta/12 text-magenta" },
  none: { label: "Sin acceso", tone: "bg-ink/10 text-ink-soft" },
} as const;

/** Acceso de un usuario a cada recetario, recetario a recetario: darlo sin pago, retirarlo (con motivo) o devolverlo. */
export function UserAccessSection({ userId, userName }: { userId: string; userName: string }) {
  const { notify } = useNotice();
  const { data, error, reload } = useApiResource<{ rows: Row[] }>(`/api/admin/users/${userId}/access`);
  const [busy, setBusy] = useState<string | null>(null);
  const [revoking, setRevoking] = useState<Row | null>(null);

  async function grant(r: Row) {
    setBusy(r.recetarioId);
    const res = await sendJson(`/api/admin/users/${userId}/access`, { action: "grant", recetarioId: r.recetarioId });
    setBusy(null);
    if (!res.ok) return notify({ message: res.data.message ?? "No se ha podido dar el acceso." });
    notify({ message: `${userName} ya tiene «${r.title}».` });
    announceUnlocksChange();
    await reload();
  }

  return (
    <section aria-labelledby={`access-${userId}`} className="mt-5">
      <h3 id={`access-${userId}`} className="px-1 text-sm font-semibold text-cobalt">Acceso a recetarios</h3>
      {error ? (
        <p role="alert" className="mt-2 px-1 text-sm text-magenta">No se ha podido cargar el acceso.</p>
      ) : !data ? (
        <div className="mt-2 grid gap-2" role="status"><span className="sr-only">Cargando…</span><Skeleton className="h-16 w-full rounded-2xl" /><Skeleton className="h-16 w-full rounded-2xl" /></div>
      ) : data.rows.length === 0 ? (
        <p className="mt-2 px-1 text-sm text-ink-soft">Todavía no hay recetarios publicados.</p>
      ) : (
        <ul className="mt-2 grid gap-2">
          {data.rows.map((r) => {
            const st = STATE[r.state];
            return (
              <li key={r.recetarioId} className={cn("rounded-2xl border-2 p-3", r.state === "revoked" ? "border-magenta/30" : "border-ink/12")}>
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <p className="min-w-0 font-semibold text-cobalt">
                    {r.title}
                    {r.archived ? <span className="ml-2 text-xs font-normal text-ink-soft">(archivado)</span> : null}
                  </p>
                  <Pill tone={st.tone}>{st.label}</Pill>
                </div>
                <p className="mt-0.5 text-[0.85rem] text-ink-soft">
                  {r.state === "active" ? `${r.source === "purchase" ? "Comprado" : "Activado por la tienda"}${r.since ? ` · ${fmt(r.since)}` : ""}` : null}
                  {r.state === "revoked" ? `Retirado${r.since ? ` el ${fmt(r.since)}` : ""}${r.reason ? ` · ${r.reason}` : ""}` : null}
                  {r.pendingRequest ? `${r.state === "none" ? "" : " · "}Tiene una solicitud de desbloqueo pendiente` : null}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {r.state === "active" ? (
                    <Button variant="ghost" size="md" disabled={busy === r.recetarioId} onClick={() => setRevoking(r)}>Retirar acceso</Button>
                  ) : (
                    <Button variant="primary" size="md" disabled={busy === r.recetarioId} onClick={() => void grant(r)}>
                      {busy === r.recetarioId ? "Guardando…" : r.state === "revoked" ? "Devolver acceso" : "Dar acceso"}
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ReasonModal
        open={revoking !== null}
        title={`Retirar «${revoking?.title ?? ""}»`}
        description={<><strong>{userName}</strong> dejará de poder descargarlo y verá este motivo en su centro de notificaciones. Queda registrado y puedes devolvérselo cuando quieras.</>}
        label="Motivo"
        confirmLabel="Retirar acceso"
        onClose={() => setRevoking(null)}
        onConfirm={async (reason) => {
          if (!revoking) return null;
          const res = await sendJson(`/api/admin/users/${userId}/access`, { action: "revoke", recetarioId: revoking.recetarioId, reason });
          if (!res.ok) return res.data.message ?? "No se ha podido retirar el acceso.";
          notify({ message: `Acceso retirado a ${userName}.` });
          await reload();
          return null;
        }}
      />
    </section>
  );
}
