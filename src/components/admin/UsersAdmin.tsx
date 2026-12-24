"use client";

import { useState, type FormEvent } from "react";

import { useSession } from "@/components/auth/SessionProvider";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Pager } from "@/components/ui/Pager";
import { assignableRoles, ROLE_LABELS } from "@/lib/auth/roles";

import { UserManageModal } from "./UserManageModal";
import { AdminPageHeader, FilterPanel, Pill } from "./ui";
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

  const columns: Column<AdminUser>[] = [
    {
      key: "account",
      header: "Cuenta",
      primary: true,
      cell: (u) => (
        <>
          <p className="font-bold text-cobalt">{u.anonymized ? "Cuenta eliminada" : userFullName(u)}</p>
          {u.anonymized ? null : <p className="break-all text-sm text-ink-soft">{u.email}</p>}
        </>
      ),
    },
    {
      key: "status",
      header: "Estado",
      cell: (u) => (
        <span className="flex flex-wrap justify-end gap-1.5 @min-[40rem]:justify-start">
          {badges(u).map((b) => (
            <Pill key={b.label} tone={b.tone}>{b.label}</Pill>
          ))}
          {badges(u).length === 0 ? <span className="text-sm text-ink-soft">Activa</span> : null}
        </span>
      ),
    },
    { key: "created", header: "Alta", cellClassName: "tnum text-sm text-ink-soft", cell: (u) => formatDate(u.createdAt) },
    { key: "login", header: "Último acceso", cellClassName: "tnum text-sm text-ink-soft", cell: (u) => (u.lastLoginAt ? formatDate(u.lastLoginAt) : "Nunca") },
    {
      key: "actions",
      header: "Acciones",
      actions: true,
      srHeader: true,
      cell: (u) => (u.anonymized ? null : <Button variant="ghost" onClick={() => setSelected(u)}>Gestionar</Button>),
    },
  ];

  return (
    <section aria-labelledby="users-title">
      <AdminPageHeader id="users-title" title="Usuarios" description="Busca una cuenta para cambiarle el rol o bloquearla." />

      <FilterPanel activeCount={[filters.q, filters.role, filters.status !== "all" ? filters.status : ""].filter(Boolean).length}>
      <form onSubmit={apply} role="search" className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end">
        <div className="sm:col-span-2 lg:col-span-1">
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
        <Button type="submit" variant="primary" className="sm:col-span-2 lg:col-span-1">
          Buscar
        </Button>
      </form>
      </FilterPanel>

      <div className="mt-6" aria-live="polite">
        {data ? (
          <p className="tnum mb-3 text-sm text-ink-soft">
            {data.total} cuenta{data.total === 1 ? "" : "s"} · página {filters.page} de {pages}
          </p>
        ) : null}
        <DataTable
          caption="Cuentas"
          columns={columns}
          rows={data?.users}
          getKey={(u) => u.id}
          loading={!data && !error}
          loadingLabel="Cargando cuentas…"
          error={error ? "No se han podido cargar las cuentas." : null}
          empty="No hay cuentas con esos filtros."
        />
        {data ? <Pager page={filters.page} pages={pages} onPage={(page) => setFilters({ ...filters, page })} /> : null}
      </div>

      <UserManageModal key={selected?.id ?? "none"} user={selected} onClose={() => setSelected(null)} onChanged={() => void reload()} />
    </section>
  );
}
