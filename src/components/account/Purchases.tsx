"use client";

import { useSession } from "@/components/auth/SessionProvider";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { CardIcon } from "@/components/ui/Icons";
import { MY_RECETARIOS, type Recetario } from "@/lib/content";

/**
 * Historial de compras. PENDIENTE DE BACK (F7/pagos): pedidos reales con importe, método, comprobante y factura.
 * Por ahora sale de la biblioteca de ejemplo de las cuentas de prueba (PLACEHOLDER-PROD).
 */
export function Purchases({ catalog }: { catalog: Recetario[] }) {
  const { user } = useSession();
  const rows = (user ? (MY_RECETARIOS[user.email] ?? []) : []).flatMap((m) => {
    const r = catalog.find((x) => x.slug === m.slug);
    return r ? [{ ...m, r }] : [];
  });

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
    <ul data-placeholder className="divide-y divide-ink/10">
      {rows.map(({ slug, r, date, status }) => (
        <li key={slug} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3.5 first:pt-0 last:pb-0">
          <div className="min-w-0">
            <p className="font-semibold text-cobalt">{r.title}</p>
            <p className="text-sm text-ink-soft">
              {date} · {status.via}
            </p>
          </div>
          <p className="text-sm font-semibold text-cobalt-900">{status.kind === "ready" ? "Pagado" : "Verificando pago"}</p>
        </li>
      ))}
    </ul>
  );
}
