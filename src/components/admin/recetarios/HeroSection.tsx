"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/FormError";
import { NETWORK_ERROR } from "@/lib/api-client";
import type { AdminRecetario } from "@/lib/recetarios/dto";

const ACCEPT = ["image/jpeg", "image/png", "image/webp"];

/**
 * Sello del postre (opcional): foto redonda que se pone sobre la esquina de la portada en el escaparate de la página de inicio.
 * Sin ella se recorta la propia portada del PDF. Se muestra una vista previa de cómo quedará.
 */
export function HeroSection({ recetarioId, draft, onChanged }: { recetarioId: string; draft: NonNullable<AdminRecetario["draft"]>; onChanged: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setError(null);
    if (!ACCEPT.includes(file.type)) return setError("La imagen debe ser JPG, PNG o WEBP.");
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/recetarios/${recetarioId}/hero`, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
      if (!res.ok) setError(((await res.json().catch(() => null)) as { message?: string } | null)?.message ?? "No se ha podido subir la imagen.");
    } catch {
      setError(NETWORK_ERROR);
    }
    setBusy(false);
    if (input.current) input.current.value = "";
    onChanged();
  }

  async function remove() {
    setError(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/recetarios/${recetarioId}/hero`, { method: "DELETE" });
      if (!res.ok) setError(((await res.json().catch(() => null)) as { message?: string } | null)?.message ?? "No se ha podido quitar la foto.");
    } catch {
      setError(NETWORK_ERROR);
    }
    setBusy(false);
    onChanged();
  }

  const badge = draft.heroUrl ?? draft.autoHeroUrl ?? draft.coverUrl;
  return (
    <div className="grid gap-4 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
      <div aria-hidden={!draft.coverUrl} className="relative mx-auto h-40 w-28 shrink-0 sm:mx-0">
        {draft.coverUrl ? (
          <>
            <Image src={draft.coverUrl} alt="Vista previa: portada con el sello" fill unoptimized className="rounded-lg border border-ink/10 object-cover shadow-card" />
            {badge ? (
              <span className="absolute -bottom-3 -right-4 size-16 overflow-hidden rounded-full border-4 border-crema-50 shadow-card">
                <Image src={badge} alt="" fill unoptimized className="object-cover" />
              </span>
            ) : null}
          </>
        ) : (
          <span className="grid h-full place-items-center rounded-lg border-2 border-dashed border-ink/20 px-2 text-center text-xs text-ink-soft">Se verá aquí al subir el PDF</span>
        )}
      </div>
      <div className="grid gap-3">
        <p className="text-[0.95rem] text-ink-soft">
          {draft.heroUrl ? "Así se verá el sello sobre la portada." : "Sin foto propia se usa la portada que se generó al subir el PDF. Sube una foto del postre (mejor cuadrada y con el postre centrado) para un resultado más vistoso."}
        </p>
        <input ref={input} type="file" accept={ACCEPT.join(",")} className="sr-only" disabled={busy} onChange={(e) => e.target.files?.[0] && void upload(e.target.files[0])} />
        <Button variant="ghost" className="justify-self-start" disabled={busy} onClick={() => input.current?.click()}>
          {busy ? "Un momento…" : draft.heroUrl ? "Cambiar la foto" : "Subir una foto"}
        </Button>
        {draft.heroUrl ? (
          <Button variant="ghost" className="justify-self-start" disabled={busy} onClick={remove}>
            Quitar mi foto y usar la del PDF
          </Button>
        ) : null}
        <FormError message={error} />
      </div>
    </div>
  );
}
