import type { AdminUser } from "./useAdminUsers";

export const formatDate = (iso: string) => new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" });
export const userFullName = (u: Pick<AdminUser, "name" | "lastName1" | "lastName2">) => `${u.name} ${u.lastName1} ${u.lastName2}`.trim();
