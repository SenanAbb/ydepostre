"use client";

import { useId, useState } from "react";

import { useSession } from "@/components/auth/SessionProvider";
import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/FormError";
import { Modal } from "@/components/ui/Modal";
import { useNotice } from "@/components/ui/Notice";
import { sendJson } from "@/lib/api-client";
import { assignableRoles, canChangeRole, canSetBlocked, ROLE_LABELS } from "@/lib/auth/roles";
import type { Role } from "@/lib/auth/types";

import { UserAccessSection } from "./UserAccessSection";
import { DeletionResolveModal, type ResolveTarget } from "./DeletionResolveModal";
import { formatDate, userFullName } from "./user-format";
import type { AdminUser } from "./useAdminUsers";

type Props = { user: AdminUser | null; onClose: () => void; onChanged: () => void };

/**
 * Gestión de una cuenta: cambiar su rol y bloquearla o desbloquearla. Los botones se ofrecen según las reglas de
 * `lib/auth/roles.ts`, pero la autoridad es el servidor (que repite la comprobación en cada cambio).
 */
export function UserManageModal({ user, onClose, onChanged }: Props) {
  const { user: me } = useSession();
  const { notify } = useNotice();
  const titleId = useId();
  const [role, setRole] = useState<Role | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resolving, setResolving] = useState<ResolveTarget | null>(null);

  if (!user || !me) return null;
  const selected = role ?? user.role;
  const mayChangeRole = assignableRoles(me.role).some((r) => canChangeRole(me, user, r));
  const mayBlock = canSetBlocked(me, user, !user.blocked);
  const request = user.deletionRequest;
  const daysLeft = request?.daysLeft ?? 0;
  const resolve = (action: ResolveTarget["action"]) => request && setResolving({ requestId: request.id, who: userFullName(user), action });

  async function apply(body: { role: Role } | { blocked: boolean }, success: string) {
    if (!user) return;
    setBusy(true);
    setError(null);
    const res = await sendJson(`/api/admin/users/${user.id}`, body, "PATCH");
    setBusy(false);
    if (!res.ok) return setError(res.data.message ?? "No se ha podido hacer el cambio.");
    notify({ message: success });
    onChanged();
    onClose();
  }

  return (
    <>
    <Modal open={resolving === null} onClose={() => !busy && onClose()} labelledBy={titleId}>
      <h2 id={titleId} className="text-h3">
        {userFullName(user)}
      </h2>
      <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-[0.95rem]">
        <dt className="text-ink-soft">Correo</dt>
        <dd className="break-all">{user.email}</dd>
        <dt className="text-ink-soft">Teléfono</dt>
        <dd>{user.phone ?? "—"}</dd>
        <dt className="text-ink-soft">Alta</dt>
        <dd>{formatDate(user.createdAt)}</dd>
        <dt className="text-ink-soft">Último acceso</dt>
        <dd>{user.lastLoginAt ? formatDate(user.lastLoginAt) : "Nunca"}</dd>
      </dl>

      <div className="mt-5 grid gap-1.5">
        <label htmlFor={`${titleId}-role`} className="px-1 text-sm font-semibold text-cobalt">
          Rol
        </label>
        <div className="flex flex-wrap gap-2">
          <select
            id={`${titleId}-role`}
            value={selected}
            disabled={!mayChangeRole || busy}
            onChange={(e) => setRole(e.target.value as Role)}
            className="min-h-12 min-w-0 flex-1 rounded-full border-2 border-ink/20 bg-field px-5 text-ink disabled:opacity-60"
          >
            {assignableRoles(me.role)
              .concat(assignableRoles(me.role).includes(user.role) ? [] : [user.role])
              .map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
          </select>
          <Button
            variant="primary"
            disabled={busy || !canChangeRole(me, user, selected)}
            onClick={() => apply({ role: selected }, `Ahora ${userFullName(user)} es ${ROLE_LABELS[selected].toLowerCase()}.`)}
          >
            Guardar rol
          </Button>
        </div>
        {!mayChangeRole ? <p className="px-2 text-[0.85rem] text-ink-soft">{user.id === me.id ? "No puedes cambiar tu propio rol." : "No puedes cambiar el rol de alguien por encima de ti."}</p> : null}
      </div>

      <div className="mt-5">
        <Button
          variant={user.blocked ? "primary" : "sell"}
          disabled={busy || !mayBlock}
          onClick={() => apply({ blocked: !user.blocked }, user.blocked ? "Cuenta desbloqueada." : "Cuenta bloqueada y sesiones cerradas.")}
        >
          {user.blocked ? "Desbloquear cuenta" : "Bloquear cuenta"}
        </Button>
        <p className="mt-1.5 px-2 text-[0.85rem] text-ink-soft">
          {mayBlock ? (user.blocked ? "No puede entrar mientras esté bloqueada." : "Cierra sus sesiones y le impide entrar hasta que la desbloquees.") : user.blocked ? "No puedes desbloquear esta cuenta." : "Solo se puede bloquear a cuentas con un rol inferior al tuyo."}
        </p>
      </div>

      {user.role === "user" ? <UserAccessSection userId={user.id} userName={userFullName(user)} /> : null}

      {request ? (
        <div className="mt-5 rounded-2xl border-2 border-magenta/40 bg-magenta/5 p-4">
          <p className="font-bold text-magenta">Pide eliminar su cuenta</p>
          <p className="mt-1 text-[0.9rem] text-ink-soft">
            Solicitada el {formatDate(request.requestedAt)} · {daysLeft < 0 ? `plazo vencido hace ${-daysLeft} d` : `quedan ${daysLeft} d`} para resolverla.
          </p>
          {user.role !== "user" ? (
            <p className="mt-2 text-[0.85rem] text-ink-soft">Es una cuenta de administración: cambia su rol antes de eliminarla.</p>
          ) : null}
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="sell" disabled={busy || user.role !== "user"} onClick={() => resolve("complete")}>
              Eliminar datos
            </Button>
            <Button variant="ghost" disabled={busy} onClick={() => resolve("reject")}>
              Rechazar
            </Button>
          </div>
        </div>
      ) : null}

      <FormError message={error} />
      <div className="mt-6">
        <Button variant="ghost" disabled={busy} onClick={onClose}>
          Cerrar
        </Button>
      </div>
    </Modal>
    <DeletionResolveModal
      target={resolving}
      onClose={() => setResolving(null)}
      onDone={() => {
        setResolving(null);
        onChanged();
        onClose();
      }}
    />
    </>
  );
}
