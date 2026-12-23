"use client";

import { CheckField, TextField } from "@/components/ui/Field";
import type { Content } from "@/lib/recetarios/schema";

import { HighlightsField, InsideField, LinesField } from "./ListFields";

/** Estado del formulario: el contenido y los precios como texto (para poder escribir «9,» sin que se normalice). */
export type FormState = { content: Content; price: string; oldPrice: string };

export const initialForm = (c: Content): FormState => ({ content: c, price: c.usd?.toString() ?? "", oldPrice: c.oldUsd?.toString() ?? "" });

const parsePrice = (raw: string): number | null => {
  const n = Number.parseFloat(raw.replace(",", "."));
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
};

/** Contenido listo para guardar o validar: precios ya convertidos a número. */
export const contentOf = (f: FormState): Content => ({ ...f.content, usd: parsePrice(f.price), oldUsd: parsePrice(f.oldPrice) });

const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <fieldset className="grid gap-3 border-t border-ink/10 pt-5 first:border-0 first:pt-0">
    <legend className="mb-1 text-xs font-bold uppercase tracking-wider text-magenta">{title}</legend>
    {children}
  </fieldset>
);

/** Datos editables del borrador, en tres grupos. El estado vive en el editor (que guarda y valida); aquí solo se pintan los campos. */
export function ContentForm({ value, onChange }: { value: FormState; onChange: (v: FormState) => void }) {
  const c = value.content;
  const set = (patch: Partial<Content>) => onChange({ ...value, content: { ...c, ...patch } });

  return (
    <div className="grid gap-6">
      <Group title="Cómo se presenta">
        <TextField label="Título" placeholder="Cheesecakes" maxLength={120} value={c.title} onChange={(e) => set({ title: e.target.value })} />
        <TextField label="Resumen corto" hint="Una línea para las tarjetas (p. ej. «1 receta · 2 tamaños»)." placeholder="4 sabores · 2 tamaños" maxLength={120} value={c.summary} onChange={(e) => set({ summary: e.target.value })} />
        <label className="block text-sm font-semibold text-cobalt">
          <span className="px-1">Descripción</span>
          <textarea
            rows={3}
            maxLength={400}
            placeholder="Cuatro cheesecakes de pastelería, en dos tamaños y con las cantidades listas para multiplicar."
            value={c.blurb}
            onChange={(e) => set({ blurb: e.target.value })}
            className="mt-1.5 w-full rounded-2xl border-2 border-ink/20 bg-field px-4 py-3 font-normal text-ink"
          />
          <span className="mt-1 block px-1 text-right text-[0.8rem] font-normal text-ink-soft">{c.blurb.length}/400</span>
        </label>
      </Group>

      <Group title="Precio">
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="Precio (USD)" placeholder="14.90" inputMode="decimal" value={value.price} onChange={(e) => onChange({ ...value, price: e.target.value })} />
          <TextField label="Precio anterior (opcional)" hint="Se muestra tachado." placeholder="19.90" inputMode="decimal" value={value.oldPrice} onChange={(e) => onChange({ ...value, oldPrice: e.target.value })} />
        </div>
        <CheckField label="Recetario premium" checked={c.premium} onChange={(e) => set({ premium: e.target.checked })} />
      </Group>

      <Group title="Qué contiene">
        <HighlightsField value={c.highlights} onChange={(highlights) => set({ highlights })} />
        <InsideField value={c.inside} onChange={(inside) => set({ inside })} />
        <LinesField
          label="Qué incluye el PDF"
          hint="Uno por línea."
          placeholder={"Paso a paso con ilustraciones\nTips y recomendaciones de la pastelera\nCarta de la pastelera"}
          value={c.includes}
          onChange={(includes) => set({ includes })}
        />
        <LinesField label="Postres con reseñas" hint="Nombre del postre tal como aparece en las reseñas; uno por línea." placeholder="Cheesecake de pistacho" value={c.reviewed} onChange={(reviewed) => set({ reviewed })} />
      </Group>
    </div>
  );
}
