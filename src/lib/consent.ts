/**
 * Consentimiento de cookies (almacén externo sobre localStorage, sin dependencias).
 * Categorías: las técnicas no necesitan permiso; solo se pregunta por la analítica.
 * Sube CONSENT_VERSION cuando cambie lo que se pide: se vuelve a preguntar a todo el mundo.
 */
export type Consent = { analytics: boolean; at: string; v: number };

export const CONSENT_VERSION = 1;
const KEY = "ydp-cookie-consent";

const listeners = new Set<() => void>();
let cache: { raw: string | null; value: Consent | null } = { raw: null, value: null };

function parse(raw: string | null): Consent | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Partial<Consent>;
    return data.v === CONSENT_VERSION && typeof data.analytics === "boolean" ? (data as Consent) : null;
  } catch {
    return null;
  }
}

/** Decisión guardada, o `null` si aún no hay (o es de una versión antigua). Referencia estable entre llamadas. */
export function readConsent(): Consent | null {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    /* sin almacenamiento: se pregunta en cada carga */
  }
  if (raw !== cache.raw) cache = { raw, value: parse(raw) };
  return cache.value;
}

export function writeConsent(analytics: boolean): void {
  const value: Consent = { analytics, at: new Date().toISOString(), v: CONSENT_VERSION };
  try {
    localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    cache = { raw: null, value }; // sin almacenamiento: vale para esta carga
  }
  listeners.forEach((l) => l());
}

export function subscribeConsent(onChange: () => void): () => void {
  listeners.add(onChange);
  const onStorage = (e: StorageEvent) => e.key === KEY && onChange(); // cambios desde otra pestaña
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}
