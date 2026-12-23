import "server-only";

/** Piezas comunes de los límites de frecuencia (login, recuperar contraseña, registro, verificación de correo). */
export const MINUTE_MS = 60_000;
export const HOUR_MS = 60 * MINUTE_MS;
export const DAY_MS = 24 * HOUR_MS;

/** Inicio de una ventana de `windowMs` que termina ahora: `where: { createdAt: { gte: since(HOUR_MS) } }`. */
export const since = (windowMs: number) => new Date(Date.now() - windowMs);

const PURGE_AFTER_MS = 30 * DAY_MS;
const PURGE_PROBABILITY = 0.01;

/**
 * Los registros de intentos antiguos no sirven para nada: de vez en cuando (1 % de las llamadas) se borran los de más
 * de 30 días para que la tabla no crezca sin límite. `purge` recibe la fecha de corte. No bloquea ni lanza.
 */
export function purgeOldSometimes(purge: (olderThan: Date) => Promise<unknown>): void {
  if (Math.random() < PURGE_PROBABILITY) void purge(since(PURGE_AFTER_MS)).catch(() => {});
}
