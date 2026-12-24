import { fmtUsd } from "@/lib/format";

/** Precio base en USD. (El equivalente en Bs se quitó por ahora: `fmtBs` en lib/format.ts queda listo para cuando haya tasa real.) */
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
    </div>
  );
}
