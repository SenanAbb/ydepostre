/**
 * Formato de precios. Base en USD; el equivalente en Bs usa una tasa editable desde admin.
 * PLACEHOLDER-PROD: la tasa real vendrá del panel admin (ver docs/payments-venezuela.md).
 */
export const BS_RATE_PLACEHOLDER = 100; // PLACEHOLDER-PROD: 1 USD = X Bs (valor inventado)

const bs = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 });

export function fmtUsd(n: number): string {
  return `US$ ${n.toFixed(2).replace(".", ",")}`;
}

export function fmtBs(usd: number, rate: number = BS_RATE_PLACEHOLDER): string {
  return `Bs ${bs.format(Math.round(usd * rate))}`;
}

export function fmtRating(n: number): string {
  return n.toFixed(1).replace(".", ",");
}
