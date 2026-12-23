"use client";

import type { Role } from "@/lib/auth/types";

import { useApiResource } from "./useApiResource";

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
  const params = new URLSearchParams({ q: filters.q, role: filters.role, status: filters.status, page: String(filters.page) });
  return useApiResource<Page>(`/api/admin/users?${params}`);
}
