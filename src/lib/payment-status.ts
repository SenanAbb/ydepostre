import type { AdminPaymentRow, PaymentRow } from "@/lib/payments/service";

/** Los `Date` del servidor llegan al navegador como texto ISO. */
type Wire<T> = { [K in keyof T]: T[K] extends Date ? string : T[K] extends Date | null ? string | null : T[K] };
export type PaymentDto = Wire<PaymentRow>;
export type AdminPaymentDto = Wire<AdminPaymentRow>;

export const PAYMENT_STATUS: Record<string, { label: string; tone: string }> = {
  paid: { label: "Pagado", tone: "bg-cobalt/12 text-cobalt" },
  pending: { label: "Pendiente de pago", tone: "bg-gold-300/50 text-cobalt-900" },
  failed: { label: "Fallido", tone: "bg-magenta/12 text-magenta" },
  expired: { label: "Caducado", tone: "bg-ink/10 text-ink-soft" },
  refunded: { label: "Reembolsado", tone: "bg-ink/10 text-ink-soft" },
  rejected: { label: "Rechazado", tone: "bg-magenta/12 text-magenta" },
};
/** En un desbloqueo con comprobante los estados se llaman distinto: «En revisión», «Aprobado». */
const UNLOCK_STATUS: Record<string, { label: string; tone: string }> = {
  pending: { label: "En revisión", tone: "bg-gold-300/50 text-cobalt-900" },
  paid: { label: "Aprobado", tone: "bg-cobalt/12 text-cobalt" },
  rejected: { label: "Rechazado", tone: "bg-magenta/12 text-magenta" },
};
export const paymentStatus = (s: string, kind?: string) => (kind === "unlock" ? UNLOCK_STATUS[s] : undefined) ?? PAYMENT_STATUS[s] ?? { label: s, tone: "bg-ink/10 text-ink-soft" };

export const PAYMENT_KIND_LABEL: Record<string, string> = { purchase: "Compra", unlock: "Desbloqueo" };
