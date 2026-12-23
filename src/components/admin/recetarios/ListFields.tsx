"use client";

import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import type { Content } from "@/lib/recetarios/schema";

const area = "mt-1.5 w-full rounded-2xl border-2 border-ink/20 bg-field px-4 py-3 text-ink";

/** Una línea de texto por elemento (qué incluye el PDF, postres con reseñas…). */
export function LinesField({ label, hint, placeholder, value, onChange }: { label: string; hint: string; placeholder?: string; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <label className="block text-sm font-semibold text-cobalt">
      <span className="px-1">{label}</span>
      <textarea
        rows={Math.max(3, value.length + 1)}
        className={`${area} font-normal`}
        placeholder={placeholder}
        defaultValue={value.join("\n")}
        onChange={(e) => onChange(e.target.value.split("\n").map((l) => l.trim()).filter(Boolean))}
      />
      <span className="mt-1 block px-1 text-[0.85rem] font-normal text-ink-soft">{hint}</span>
    </label>
  );
}

/** Cifras destacadas (valor + etiqueta): hasta 6. */
export function HighlightsField({ value, onChange }: { value: Content["highlights"]; onChange: (v: Content["highlights"]) => void }) {
  const set = (i: number, patch: Partial<Content["highlights"][number]>) => onChange(value.map((h, j) => (j === i ? { ...h, ...patch } : h)));
  return (
    <fieldset className="grid gap-2">
      <legend className="px-1 text-sm font-semibold text-cobalt">Cifras destacadas</legend>
      <p className="px-1 text-[0.85rem] text-ink-soft">Hasta 3 recomendadas (p. ej. 4 · sabores, 2 · tamaños, 14 · páginas). Se ven bajo el título.</p>
      {value.map((h, i) => (
        <div key={i} className="flex items-start gap-2">
          <div className="w-24 shrink-0">
            <TextField label="Valor" placeholder="4" value={h.value} maxLength={12} onChange={(e) => set(i, { value: e.target.value })} />
          </div>
          <div className="min-w-0 flex-1">
            <TextField label="Etiqueta" placeholder="sabores" value={h.label} maxLength={24} onChange={(e) => set(i, { label: e.target.value })} />
          </div>
          <Button variant="ghost" className="mt-8 shrink-0" aria-label={`Quitar cifra ${i + 1}`} onClick={() => onChange(value.filter((_, j) => j !== i))}>
            Quitar
          </Button>
        </div>
      ))}
      {value.length < 6 ? (
        <Button variant="ghost" className="justify-self-start" onClick={() => onChange([...value, { value: "", label: "" }])}>
          Añadir cifra
        </Button>
      ) : null}
    </fieldset>
  );
}

/** "Qué hay dentro": grupos con título y una línea por elemento. */
export function InsideField({ value, onChange }: { value: Content["inside"]; onChange: (v: Content["inside"]) => void }) {
  const set = (i: number, patch: Partial<Content["inside"][number]>) => onChange(value.map((g, j) => (j === i ? { ...g, ...patch } : g)));
  return (
    <fieldset className="grid gap-3">
      <legend className="px-1 text-sm font-semibold text-cobalt">Qué hay dentro</legend>
      <p className="px-1 text-[0.85rem] text-ink-soft">Grupos con su lista: sabores, tamaños, versiones, proceso…</p>
      {value.map((g, i) => (
        <div key={i} className="rounded-2xl border border-ink/10 p-3">
          <TextField label="Grupo (sabores, tamaños…)" placeholder="Sabores" value={g.label} maxLength={40} onChange={(e) => set(i, { label: e.target.value })} />
          <LinesField label="Elementos" hint="Uno por línea." placeholder={"Fresas\nPistacho\nOreo\nBrownie"} value={g.items} onChange={(items) => set(i, { items })} />
          <Button variant="ghost" className="mt-2" onClick={() => onChange(value.filter((_, j) => j !== i))}>
            Quitar grupo
          </Button>
        </div>
      ))}
      {value.length < 8 ? (
        <Button variant="ghost" className="justify-self-start" onClick={() => onChange([...value, { label: "", items: [] }])}>
          Añadir grupo
        </Button>
      ) : null}
    </fieldset>
  );
}
