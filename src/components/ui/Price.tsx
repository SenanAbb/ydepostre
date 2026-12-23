import { fmtBs, fmtUsd } from "@/lib/format";

/** Precio base en USD con equivalente aproximado en Bs (tasa editable desde admin). */
export function Price({ usd, oldUsd }: { usd: number; oldUsd?: number }) {
  return (
    <div className="leading-tight whitespace-nowrap">
      <div className="flex flex-wrap items-baseline gap-x-2">
        <span className="text-2xl font-bold text-magenta">
          <span className="sr-only">Precio: </span>
          {fmtUsd(usd)}
        </span>
        {oldUsd ? (
          <s className="text-sm text-ink-soft">
            <span className="sr-only">Antes: </span>
            {fmtUsd(oldUsd)}
          </s>
        ) : null}
      </div>
      {/* PLACEHOLDER-PROD: la tasa Bs real vendrá del panel admin */}
      <p data-placeholder className="mt-0.5 text-xs text-ink-soft">
        ≈ {fmtBs(usd)} al cambio
      </p>
    </div>
  );
}
