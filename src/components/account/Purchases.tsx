"use client";

import Link from "next/link";

import { useApiResource } from "@/components/admin/useApiResource";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { CardIcon } from "@/components/ui/Icons";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { fmtMoney, methodLabel } from "@/lib/currency";
import { PAYMENT_KIND_LABEL, paymentStatus, type PaymentDto } from "@/lib/payment-status";
import { cn } from "@/lib/cn";

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" });

/** Historial de pagos del usuario: cada intento, con su importe, método, estado, factura y recibo. */
export function Purchases() {
  const { data, error } = useApiResource<{ payments: PaymentDto[] }>("/api/account/payments");

  if (error) return <p role="alert" className="text-magenta">No hemos podido cargar tus pagos.</p>;
  if (!data) return <ListSkeleton rows={3} label="Cargando tus pagos…" />;
  // Los intentos que se abandonaron sin pagar no aportan nada al historial.
  const rows = data.payments.filter((p) => !(p.status === "pending" || p.status === "expired") || p.kind !== "purchase");

  if (!rows.length) {
    return (
      <EmptyState icon={<CardIcon className="size-8" />} title="Aún no has comprado nada" text="Tus compras y el estado de cada pago aparecerán aquí.">
        <ButtonLink href="/recetarios" variant="sell" size="lg">
          Ver el catálogo
        </ButtonLink>
      </EmptyState>
    );
  }
  return (
    <ul className="fade-in divide-y divide-ink/10">
      {rows.map((p) => {
        const st = paymentStatus(p.status);
        return (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-4 first:pt-0 last:pb-0">
            <div className="min-w-0">
              <p className="font-semibold text-cobalt">
                {p.recetario.slug ? (
                  <Link href={`/recetarios/${p.recetario.slug}`} className="underline-offset-4 hover:underline">
                    {p.recetario.title}
                  </Link>
                ) : (
                  p.recetario.title
                )}
              </p>
              <p className="text-sm text-ink-soft">
                {PAYMENT_KIND_LABEL[p.kind] ?? p.kind} · {fmtDate(p.createdAt)} · {methodLabel(p.method)}
              </p>
              {p.invoice ? (
                <p className="text-sm text-ink-soft">
                  Factura {p.invoice}
                  {p.receiptUrl ? (
                    <>
                      {" · "}
                      <a href={p.receiptUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-cobalt underline underline-offset-2">
                        Ver recibo
                      </a>
                    </>
                  ) : null}
                </p>
              ) : null}
            </div>
            <div className="text-right">
              <p className="tnum font-bold text-cobalt-900">{fmtMoney(p.amountCents, p.currency)}</p>
              <span className={cn("mt-1 inline-block rounded-full px-2.5 py-0.5 text-[0.8rem] font-semibold", st.tone)}>{st.label}</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
