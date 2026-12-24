"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/FormError";
import { Modal } from "@/components/ui/Modal";
import { getJson, sendJson } from "@/lib/api-client";
import { cn } from "@/lib/cn";
import type { Recetario } from "@/lib/content";
import { fmtMoney, toCents, type Currency } from "@/lib/currency";

/** EUR por defecto si el navegador está en una zona horaria europea; USD en el resto. */
const guessCurrency = (): Currency => (Intl.DateTimeFormat().resolvedOptions().timeZone.startsWith("Europe/") ? "EUR" : "USD");

/**
 * Elección de divisa y salto al pago seguro de Stripe (tarjeta, PayPal, Apple Pay… según lo activado en Stripe).
 * El importe de aquí es informativo: el servidor lo recalcula con el precio publicado y la tasa vigente.
 */
export function CheckoutModal({ r, open, onClose }: { r: Recetario; open: boolean; onClose: () => void }) {
  const [currency, setCurrency] = useState<Currency>("USD");
  const [eurRate, setEurRate] = useState<number | null | undefined>(undefined); // undefined = cargando
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    void getJson<{ EUR: number | null }>("/api/rates").then((res) => {
      if (!alive) return;
      const rate = res.ok ? (res.data.EUR ?? null) : null;
      setEurRate(rate);
      setCurrency(rate && guessCurrency() === "EUR" ? "EUR" : "USD");
    });
    return () => {
      alive = false;
    };
  }, [open]);

  const rate = currency === "EUR" ? eurRate : 1;
  const amount = rate ? fmtMoney(toCents(r.usd, rate), currency) : null;

  async function pay() {
    setBusy(true);
    setError(null);
    const res = await sendJson<{ url: string }>(`/api/recetarios/${r.slug}/checkout`, { currency });
    if (res.ok && res.data.url) return void window.location.assign(res.data.url); // sigue «ocupado» mientras navega
    setBusy(false);
    setError(res.data.message ?? "No hemos podido iniciar el pago.");
  }

  return (
    <Modal open={open} onClose={onClose} labelledBy="checkout-title">
      <h2 id="checkout-title" className="text-h3">
        Comprar «{r.title}»
      </h2>
      <p className="mt-2 text-ink-soft">Pago único y seguro con Stripe. Podrás pagar con tarjeta, PayPal o Apple Pay según tu dispositivo.</p>

      <fieldset className="mt-5">
        <legend className="mb-2 text-sm font-semibold text-cobalt">Pagar en</legend>
        <div className="grid grid-cols-2 gap-2">
          {(["USD", "EUR"] as const).map((c) => {
            const disabled = c === "EUR" && eurRate === null;
            return (
              <label
                key={c}
                className={cn(
                  "flex min-h-14 cursor-pointer items-center justify-center rounded-2xl border-2 px-3 text-center font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-magenta",
                  currency === c ? "border-cobalt bg-cobalt/8 text-cobalt" : "border-ink/20 text-ink-soft",
                  disabled && "cursor-not-allowed opacity-50",
                )}
              >
                <input type="radio" name="currency" value={c} checked={currency === c} disabled={disabled} onChange={() => setCurrency(c)} className="sr-only" />
                {c === "USD" ? "Dólares (US$)" : "Euros (€)"}
              </label>
            );
          })}
        </div>
        {eurRate === null ? <p className="mt-2 text-sm text-ink-soft">Los euros no están disponibles ahora mismo.</p> : null}
      </fieldset>

      <p className="mt-5 flex items-baseline justify-between gap-3 rounded-2xl bg-rosa-200/50 px-4 py-3">
        <span className="text-sm font-semibold text-cobalt">Total</span>
        <span className="tnum text-2xl font-bold text-magenta" aria-live="polite">
          {amount ?? "…"}
        </span>
      </p>
      {currency === "EUR" ? <p className="mt-2 text-sm text-ink-soft">Importe aproximado al cambio de hoy (BCE); el definitivo es el que verás en Stripe.</p> : null}

      <FormError message={error} />
      <Button variant="sell" size="lg" className="mt-5 w-full" onClick={pay} disabled={busy || !amount}>
        {busy ? "Abriendo el pago…" : amount ? `Pagar ${amount}` : "Pagar"}
      </Button>
      <Button variant="ghost" className="mt-2 w-full" onClick={onClose} disabled={busy}>
        Cancelar
      </Button>
    </Modal>
  );
}
