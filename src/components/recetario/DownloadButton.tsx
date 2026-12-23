"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { DownloadIcon } from "@/components/ui/Icons";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/cn";
import type { Recetario } from "@/lib/content";

/**
 * Botón de descarga del PDF. PENDIENTE DE BACK: la descarga real pide una URL firmada de corta vida tras
 * verificar el acceso en servidor (y lleva marca de agua personal). Aquí abre un aviso provisional.
 */
export function DownloadButton({ r, size = "lg", className }: { r: Recetario; size?: "md" | "lg"; className?: string }) {
  const [open, setOpen] = useState(false);
  const id = `download-${r.slug}`;
  return (
    <>
      <Button variant="primary" size={size} className={cn("gap-2", className)} onClick={() => setOpen(true)}>
        <DownloadIcon className="size-5" />
        Descargar PDF <span className="font-normal opacity-80">· {r.pdfMB.toString().replace(".", ",")} MB</span>
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} labelledBy={id}>
        <h2 id={id} className="text-h3">
          La descarga llega pronto
        </h2>
        <p className="mt-2 text-ink-soft">
          Estamos terminando la descarga segura de <strong>{r.title}</strong>. En cuanto esté, aquí tendrás tu PDF.
        </p>
        <Button variant="primary" className="mt-6 w-full" onClick={() => setOpen(false)}>
          Entendido
        </Button>
      </Modal>
    </>
  );
}
