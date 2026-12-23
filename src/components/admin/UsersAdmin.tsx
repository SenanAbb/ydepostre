"use client";

import { useState, type FormEvent } from "react";

import { useSession } from "@/components/auth/SessionProvider";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { assignableRoles, ROLE_LABELS } from "@/lib/auth/roles";

import { UserManageModal } from "./UserManageModal";
import { formatDate, userFullName } from "./user-format";
import { useAdminUsers, type AdminUser, type UserFilters } from "./useAdminUsers";

const STATUS_OPTIONS = [
  ["all", "Todas las cuentas"],
  ["unverified", "Correo sin confirmar"],
  ["suspended", "Suspendidas"],
  ["blocked", "Bloqueadas"],
  ["pending_deletion", "Con solicitud de eliminación"],
  ["deleted", "Eliminadas"],
] as const;

const select = "min-h-12 w-full rounded-full border-2 border-ink/20 bg-field px-5 text-ink";

/** Etiquetas de estado de una cuenta (solo las que aplican). */
function badges(u: AdminUser): { label: string; tone: string }[] {
  return [
    u.role !== "user" && { label: ROLE_LABELS[u.role], tone: "bg-cobalt text-crema-50" },
    u.blocked && { label: "Bloqueada", tone: "bg-magenta/10 text-magenta" },
    u.suspended && { label: "Suspendida", tone: "bg-gold-300/40 text-cobalt-900" },
    u.deletionRequested && { label: "Pide eliminarla", tone: "bg-magenta/10 text-magenta" },
    !u.emailVerified && !u.anonymized && { label: "Sin confirmar", tone: "bg-ink/10 text-ink-soft" },
    u.anonymized && { label: "Eliminada", tone: "bg-ink/10 text-ink-soft" },
  ].filter((b): b is { label: string; tone: string } => b !== false);
}

/** Gestión de cuentas: buscar, filtrar por rol y estado, y abrir la ficha para cambiar el rol o bloquear. */
export function UsersAdmin() {
  const { user: me } = useSession();
  const [filters, setFilters] = useState<UserFilters>({ q: "", role: "", status: "all", page: 1 });
  const [draft, setDraft] = useState({ q: "", role: "", status: "all" });
  const [selected, setSelected] = useState<AdminUser | null>(null);
  const { data, error, reload } = useAdminUsers(filters);
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  function apply(e: FormEvent) {
    e.preventDefault();
    setFilters({ ...draft, q: draft.q.trim(), page: 1 });
  }

  return (
    <section aria-labelledby="users-title" className="card p-5 sm:p-7">
      <h2 id="users-title" className="text-h3 font-bold text-cobalt">
        Usuarios
      </h2>
      <p className="mt-1.5 text-[0.95rem] text-ink-soft">Busca una cuenta para cambiarle el rol o bloquearla.</p>

      <form onSubmit={apply} role="search" className="mt-5 grid gap-2 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <TextField label="Buscar" name="q" type="search" placeholder="Nombre, apellidos o correo" maxLength={80} value={draft.q} onChange={(e) => setDraft({ ...draft, q: e.target.value })} />
        </div>
        <label className="text-sm font-semibold text-cobalt">
          <span className="mb-1.5 block px-1">Rol</span>
          <select className={select} value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value })}>
            <option value="">Todos</option>
            {(me ? assignableRoles(me.role) : []).map((value) => (
              <option key={value} value={value}>
                {ROLE_LABELS[value]}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold text-cobalt">
          <span className="mb-1.5 block px-1">Estado</span>
          <select className={select} value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })}>
            {STATUS_OPTIONS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <Button type="submit" variant="primary" className="sm:col-span-2">
          Buscar
        </Button>
      </form>

      <div className="mt-6" aria-live="polite">
        {error ? (
          <p role="alert" className="text-magenta">No se han podido cargar las cuentas.</p>
        ) : !data ? (
          <ListSkeleton rows={5} label="Cargando cuentas…" />
        ) : data.users.length === 0 ? (
          <p className="rounded-2xl bg-rosa-200/50 p-4 text-cobalt">No hay cuentas con esos filtros.</p>
        ) : (
          <>
            <p className="mb-3 text-sm text-ink-soft">
              {data.total} cuenta{data.total === 1 ? "" : "s"} · página {filters.page} de {pages}
            </p>
            <ul className="divide-y divide-ink/10">
              {data.users.map((u) => (
                <li key={u.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3 first:pt-0">
                  <div className="min-w-0">
                    <p className="font-bold text-cobalt">{u.anonymized ? "Cuenta eliminada" : userFullName(u)}</p>
                    {u.anonymized ? null : <p className="break-all text-sm text-ink-soft">{u.email}</p>}
                    <p className="text-sm text-ink-soft">Alta el {formatDate(u.createdAt)}</p>
                    <p className="mt-1.5 flex flex-wrap gap-1.5">
                      {badges(u).map((b) => (
                        <span key={b.label} className={cn("rounded-full px-2.5 py-0.5 text-[0.8rem] font-semibold", b.tone)}>
                          {b.label}
                        </span>
                      ))}
                    </p>
                  </div>
                  {u.anonymized ? null : (
                    <Button variant="ghost" onClick={() => setSelected(u)}>
                      Gestionar
                    </Button>
                  )}
                </li>
              ))}
            </ul>
            {pages > 1 ? (
              <nav aria-label="Paginación" className="mt-4 flex items-center justify-between gap-2">
                <Button variant="ghost" disabled={filters.page <= 1} onClick={() => setFilters({ ...filters, page: filters.page - 1 })}>
                  Anterior
                </Button>
                <Button variant="ghost" disabled={filters.page >= pages} onClick={() => setFilters({ ...filters, page: filters.page + 1 })}>
                  Siguiente
                </Button>
              </nav>
            ) : null}
          </>
        )}
      </div>

      <UserManageModal key={selected?.id ?? "none"} user={selected} onClose={() => setSelected(null)} onChanged={() => void reload()} />
    </section>
  );
}
