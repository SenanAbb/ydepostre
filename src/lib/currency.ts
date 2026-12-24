/** Divisas de cobro. Apto para cliente y servidor: el importe se calcula igual en la vista (aviso) y en el servidor (cobro real). */
export const CURRENCIES = ["USD", "EUR"] as const;
export type Currency = (typeof CURRENCIES)[number];

export const isCurrency = (v: unknown): v is Currency => CURRENCIES.includes(v as Currency);

/** Precio base en USD → céntimos de la divisa. `rate` = unidades de divisa por 1 USD (1 para USD). */
export const toCents = (usd: number, rate = 1): number => Math.round(usd * rate * 100);

export function fmtMoney(cents: number, currency: string): string {
  return new Intl.NumberFormat("es-ES", { style: "currency", currency }).format(cents / 100);
}

/** Etiqueta del método de pago que informa Stripe. */
export const METHOD_LABELS: Record<string, string> = { card: "Tarjeta", paypal: "PayPal", link: "Link", klarna: "Klarna", sepa_debit: "Domiciliación SEPA", ideal: "iDEAL", bancontact: "Bancontact", pago_movil: "Pago Móvil", zelle: "Zelle", transferencia: "Transferencia", usdt: "USDT / Binance Pay", otro: "Otro medio" };

/** Medios de pago fuera de la plataforma que se pueden declarar al pedir un desbloqueo (clave → etiqueta). */
export const MANUAL_METHODS = ["pago_movil", "zelle", "transferencia", "usdt", "otro"] as const;
export type ManualMethod = (typeof MANUAL_METHODS)[number];
export const methodLabel = (m: string | null) => (m ? (METHOD_LABELS[m] ?? m) : "Stripe");
