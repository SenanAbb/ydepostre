import type { AdminRecetario } from "@/lib/recetarios/dto";

/** Etiqueta y color del estado de un recetario en el panel. */
export function statusBadge(r: Pick<AdminRecetario, "status" | "draft" | "published">): { label: string; tone: string } {
  if (r.status === "archived") return { label: "Archivado", tone: "bg-ink/10 text-ink-soft" };
  if (r.status === "published") return r.draft ? { label: "Publicado · con borrador", tone: "bg-gold-300/40 text-cobalt-900" } : { label: "Publicado", tone: "bg-cobalt text-crema-50" };
  return { label: "Borrador", tone: "bg-gold-300/40 text-cobalt-900" };
}

export const usd = (n: number | null) => (n === null ? "—" : `$${n.toFixed(2)}`);
