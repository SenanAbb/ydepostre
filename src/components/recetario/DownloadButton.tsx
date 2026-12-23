"use client";

import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/FormError";
import { DownloadIcon } from "@/components/ui/Icons";
import { DownloadQuota, DownloadQuotaSkeleton, type Quota } from "@/components/recetario/DownloadQuota";
import { getJson, sendJson } from "@/lib/api-client";
import { cn } from "@/lib/cn";
import type { Recetario } from "@/lib/content";

/**
 * Botón de descarga del PDF. Pide un enlace de UN SOLO USO al servidor (que comprueba sesión, correo verificado, acceso y
 * límite diario) y lo abre: el archivo llega con tu marca de agua personal. Nunca hay una URL fija del PDF.
 */
export function DownloadButton({ r, size = "lg", className }: { r: Recetario; size?: "md" | "lg"; className?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quota, setQuota] = useState<{ q: Quota; at: number } | null>(null);
  const url = `/api/recetarios/${r.slug}/download`;

  const loadQuota = useCallback(async () => {
    const res = await getJson<{ quota: Quota }>(url);
    if (res.ok && res.data.quota) setQuota({ q: res.data.quota, at: Date.now() });
  }, [url]);
  useEffect(() => {
    let live = true;
    void getJson<{ quota: Quota }>(url).then((res) => {
      if (live && res.ok && res.data.quota) setQuota({ q: res.data.quota, at: Date.now() });
    });
    return () => {
      live = false;
    };
  }, [url]);

  async function download() {
    setBusy(true);
    setError(null);
    const res = await sendJson<{ url: string; quota: Quota }>(url);
    const fresh = (res.data as { quota?: Quota }).quota; // también viene con el 429
    if (fresh) setQuota({ q: fresh, at: Date.now() });
    if (res.ok && res.data.url) {
      window.location.assign(res.data.url); // Content-Disposition: attachment: la página no cambia, empieza la descarga
      setTimeout(() => setBusy(false), 4000); // el navegador no avisa cuándo empieza: se evita el doble clic un momento
      return;
    }
    setError(res.data.message ?? "No hemos podido preparar la descarga. Inténtalo de nuevo.");
    setBusy(false);
  }

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Button variant="primary" size={size} className="gap-2" onClick={download} disabled={busy || quota?.q.remaining === 0}>
        <DownloadIcon className="size-5" />
        {busy ? "Preparando tu PDF…" : <>Descargar PDF <span className="font-normal opacity-80">· {r.pdfMB.toString().replace(".", ",")} MB</span></>}
      </Button>
      {quota ? <DownloadQuota quota={quota.q} fetchedAt={quota.at} onExpire={loadQuota} /> : <DownloadQuotaSkeleton />}
      <FormError message={error} align="left" />
    </div>
  );
}
