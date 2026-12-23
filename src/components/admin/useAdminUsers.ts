"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { Role } from "@/lib/auth/types";

export type AdminUser = {
  id: string;
  name: string;
  lastName1: string;
  lastName2: string;
  email: string;
  phone: string | null;
  role: Role;
  emailVerified: boolean;
  blocked: boolean;
  suspended: boolean;
  deletionRequested: boolean;
  deletionRequest: { id: string; requestedAt: string; daysLeft: number } | null;
  anonymized: boolean;
  createdAt: string;
  lastLoginAt: string | null;
};

export type UserFilters = { q: string; role: string; status: string; page: number };
type Page = { users: AdminUser[]; total: number; pageSize: number };

/** Cuentas desde la API de administración. `data` es null hasta la primera carga; si llega una respuesta vieja, se ignora. */
export function useAdminUsers(filters: UserFilters) {
  const [data, setData] = useState<Page | null>(null);
  const [error, setError] = useState(false);
  const latest = useRef(0);
  const { q, role, status, page } = filters;

  const reload = useCallback(async () => {
    const mine = ++latest.current;
    try {
      const params = new URLSearchParams({ q, role, status, page: String(page) });
      const res = await fetch(`/api/admin/users?${params}`, { cache: "no-store" });
      if (!res.ok) throw new Error();
      const body = (await res.json()) as Page;
      if (mine === latest.current) {
        setData(body);
        setError(false);
      }
    } catch {
      if (mine === latest.current) setError(true);
    }
  }, [q, role, status, page]);

  useEffect(() => {
    // Lectura desde el servidor (sistema externo) cada vez que cambian los filtros.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
  }, [reload]);

  return { data, error, reload };
}
