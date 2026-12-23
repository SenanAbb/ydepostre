"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/FormError";
import { sendJson } from "@/lib/api-client";
import { MAX_PDF_BYTES } from "@/lib/recetarios/rules";
import type { AdminRecetario } from "@/lib/recetarios/dto";

type Draft = NonNullable<AdminRecetario["draft"]>;
type Step = "idle" | "uploading" | "processing";

const STATE: Record<Draft["processing"], string> = {
  pending: "Pendiente de procesar",
  processing: "Procesando…",
  ready: "Listo",
  failed: "Ha fallado",
};

/**
 * Subida del PDF y su procesado. El PDF va a almacenamiento PRIVADO (con Neon, directo desde el navegador con una URL
 * firmada) y el servidor genera portada, páginas de muestra y miniaturas desenfocadas. El PDF nunca se publica.
 */
export function PdfSection({ recetarioId, draft, onChanged }: { recetarioId: string; draft: Draft; onChanged: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<Step>("idle");
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setError(null);
    if (file.type !== "application/pdf") return setError("El archivo debe ser un PDF.");
    if (file.size > MAX_PDF_BYTES) return setError(`El PDF debe pesar como máximo ${MAX_PDF_BYTES / 1024 / 1024} MB.`);

    setStep("uploading");
    const init = await sendJson<{ key: string; uploadUrl: string }>(`/api/admin/recetarios/${recetarioId}/pdf`, { size: file.size });
    if (!init.ok || !init.data.uploadUrl || !init.data.key) return finish(init.data.message ?? "No se ha podido preparar la subida.");
    const put = await fetch(init.data.uploadUrl, { method: "PUT", headers: { "Content-Type": "application/pdf" }, body: file }).catch(() => null);
    if (!put?.ok) return finish("No se ha podido subir el PDF. Inténtalo de nuevo.");

    setStep("processing");
    const processed = await sendJson(`/api/admin/recetarios/${recetarioId}/process`, { key: init.data.key });
    finish(processed.ok ? null : (processed.data.message ?? "No se ha podido procesar el PDF."));
  }

  async function reprocess() {
    setError(null);
    setStep("processing");
    const res = await sendJson(`/api/admin/recetarios/${recetarioId}/process`, {});
    finish(res.ok ? null : (res.data.message ?? "No se ha podido procesar el PDF."));
  }

  function finish(message: string | null) {
    setError(message);
    setStep("idle");
    if (input.current) input.current.value = "";
    onChanged();
  }

  const busy = step !== "idle";
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-3">
        {draft.coverUrl ? <Image src={draft.coverUrl} alt="Portada del PDF" width={80} height={113} unoptimized className="h-28 w-auto rounded-lg border border-ink/10" /> : null}
        <div className="min-w-0 text-[0.95rem]">
          <p className="font-semibold text-cobalt">{draft.hasPdf ? "PDF subido" : "Sin PDF"}</p>
          <p className="text-ink-soft">
            {STATE[draft.processing]}
            {draft.pageCount ? ` · ${draft.pageCount} páginas` : ""}
            {draft.pdfMB ? ` · ${draft.pdfMB} MB` : ""}
          </p>
          {draft.processingError ? <p className="text-magenta">{draft.processingError}</p> : null}
        </div>
      </div>
      <input ref={input} type="file" accept="application/pdf" className="sr-only" id="pdf-input" disabled={busy} onChange={(e) => e.target.files?.[0] && void upload(e.target.files[0])} />
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" disabled={busy} onClick={() => input.current?.click()}>
          {step === "uploading" ? "Subiendo el PDF…" : step === "processing" ? "Procesando páginas…" : draft.hasPdf ? "Reemplazar el PDF" : "Subir el PDF"}
        </Button>
        {draft.hasPdf && draft.processing !== "ready" ? (
          <Button variant="ghost" disabled={busy} onClick={reprocess}>
            Volver a procesar
          </Button>
        ) : null}
      </div>
      {step === "processing" ? <p role="status" className="text-sm text-ink-soft">Generando portada, páginas de muestra y miniaturas. Puede tardar un minuto; no cierres esta pantalla.</p> : null}
      <FormError message={error} />
    </div>
  );
}
