/** Tipos de auth seguros para el cliente (no importan nada del servidor). */
export const ROLES = ["user", "admin", "superadmin"] as const;
export type Role = (typeof ROLES)[number];

/** Lo único del usuario que viaja al navegador. Nunca el hash ni datos internos. */
export type SessionUser = {
  id: string;
  /** Nombre de pila. */
  name: string;
  lastName1: string;
  lastName2: string;
  phone: string | null;
  email: string;
  role: Role;
  emailVerified: boolean;
};
