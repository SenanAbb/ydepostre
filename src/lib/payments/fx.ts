import "server-only";

import { db } from "@/lib/db";

/**
 * Tasa USD → EUR en vivo (Banco Central Europeo vía frankfurter.dev: pública, sin clave). La última tasa se guarda en
 * `exchange_rates`, que hace de caché compartida entre instancias y de respaldo si la API cae.
 */
const SOURCE = "Banco Central Europeo (frankfurter.dev)";
const FRESH_MS = 6 * 3_600_000; // el BCE publica una vez al día: no hace falta preguntar más
const STALE_MAX_MS = 7 * 24 * 3_600_000; // con la API caída, se sigue usando la última tasa hasta una semana

export type Rate = { perUsd: number; source: string; fetchedAt: Date; live: boolean };

async function fetchEur(): Promise<number | null> {
  try {
    const res = await fetch("https://api.frankfurter.dev/v1/latest?base=USD&symbols=EUR", { signal: AbortSignal.timeout(4000), cache: "no-store" });
    if (!res.ok) return null;
    const rate = ((await res.json()) as { rates?: { EUR?: number } }).rates?.EUR;
    // Cota de cordura: una tasa absurda (error del proveedor) no debe llegar a un cobro.
    return typeof rate === "number" && rate > 0.3 && rate < 3 ? rate : null;
  } catch {
    return null;
  }
}

/** Tasa USD → EUR vigente, o `null` si no hay ninguna fiable (entonces solo se cobra en USD). */
export async function getEurRate(): Promise<Rate | null> {
  const saved = await db.exchangeRate.findUnique({ where: { currency: "EUR" } });
  const age = saved ? Date.now() - saved.fetchedAt.getTime() : Infinity;
  if (saved && age < FRESH_MS) return { perUsd: Number(saved.perUsd), source: saved.source, fetchedAt: saved.fetchedAt, live: true };

  const fresh = await fetchEur();
  if (fresh !== null) {
    const row = await db.exchangeRate.upsert({
      where: { currency: "EUR" },
      create: { currency: "EUR", perUsd: fresh, source: SOURCE },
      update: { perUsd: fresh, source: SOURCE, fetchedAt: new Date() },
    });
    return { perUsd: fresh, source: SOURCE, fetchedAt: row.fetchedAt, live: true };
  }
  if (saved && age < STALE_MAX_MS) return { perUsd: Number(saved.perUsd), source: saved.source, fetchedAt: saved.fetchedAt, live: false };
  return null;
}
