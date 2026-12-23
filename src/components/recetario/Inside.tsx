import { CheckIcon } from "@/components/ui/Icons";
import type { Recetario } from "@/lib/content";

/** "Qué hay dentro": grupos de etiquetas (sabores, tamaños, versiones…) y lo que incluye el PDF. Cada recetario cuenta lo suyo. */
export function Inside({ r }: { r: Recetario }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-5">
        {r.inside.map((g) => (
          <div key={g.label}>
            <h3 className="text-sm font-bold uppercase tracking-wider text-magenta">{g.label}</h3>
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {g.items.map((it) => (
                <li key={it} className="rounded-full bg-rosa-200/70 px-4 py-2 text-[0.95rem] font-medium text-cobalt">
                  {it}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div>
        <h3 className="text-sm font-bold uppercase tracking-wider text-magenta">Incluye</h3>
        <ul className="mt-3 space-y-2.5">
          {r.includes.map((it) => (
            <li key={it} className="flex gap-2.5 text-ink">
              <CheckIcon className="mt-1 size-4 shrink-0 text-cobalt" />
              {it}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
