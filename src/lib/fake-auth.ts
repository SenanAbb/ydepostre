/**
 * Autenticación FALSA para diseñar el front sin backend.
 * PENDIENTE DE BACK — flujo "auth-login": sustituir por la verificación real y la sesión del servidor.
 * PLACEHOLDER-PROD: eliminar este archivo y la nota de "acceso de prueba" del modal antes de producción.
 */
export type SessionUser = { id: string; name: string; email?: string; role: "user" | "admin" };

type DemoAccount = { user: SessionUser; identifiers: readonly string[]; password: string };

/** Cuentas de prueba. La primera tiene biblioteca de ejemplo; la segunda la tiene vacía (estado vacío). */
export const DEMO_ACCOUNTS: readonly DemoAccount[] = [
  { user: { id: "demo-1", name: "Test", role: "user" }, identifiers: ["test"], password: "test" },
  { user: { id: "demo-2", name: "test", email: "test@test.com", role: "user" }, identifiers: ["test@test.com"], password: "test" },
];

/** Devuelve el usuario si las credenciales son las de una cuenta de prueba; si no, null. */
export function authenticate(identifier: string, password: string): SessionUser | null {
  const id = identifier.trim().toLowerCase();
  const account = DEMO_ACCOUNTS.find((a) => a.identifiers.includes(id) && a.password === password);
  return account?.user ?? null;
}
