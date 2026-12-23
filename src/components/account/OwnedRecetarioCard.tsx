import Image from "next/image";

import { DownloadButton } from "@/components/recetario/DownloadButton";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import type { OwnedStatus, Recetario } from "@/lib/content";

const STATUS = {
  ready: { label: "Listo para leer", tone: "bg-cobalt/10 text-cobalt", dot: "bg-cobalt" },
  verifying: { label: "Verificando tu pago", tone: "bg-gold-300/40 text-cobalt-900", dot: "bg-gold-600" },
} as const;

/**
 * Un recetario del usuario: el PDF y el estado de su compra en la misma tarjeta.
 * PENDIENTE DE BACK: estado real (entitlement, comprobante en revisión, desbloqueo manual), lector y descarga firmada.
 */
export function OwnedRecetarioCard({ r, date, status }: { r: Recetario; date: string; status: OwnedStatus }) {
  const st = STATUS[status.kind];
  const ready = status.kind === "ready";

  return (
    <article className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-2xl bg-rosa-200 sm:aspect-square sm:w-28">
        <Image src={r.cover} alt="" fill sizes="(min-width: 640px) 7rem, 90vw" className="object-cover object-top" />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="text-h3">{r.title}</h3>
        <p className="mt-1 text-sm text-ink-soft">
          {status.via} · {date}
        </p>
        <p className={cn("mt-2.5 inline-flex items-center gap-2 rounded-full px-3 py-1 text-[0.85rem] font-semibold", st.tone)}>
          <span aria-hidden="true" className={cn("size-2 rounded-full", st.dot)} />
          {st.label}
        </p>
        {!ready ? (
          <p className="mt-2 text-sm text-ink-soft">Te avisaremos por correo en cuanto confirmemos tu comprobante.</p>
        ) : null}
      </div>

      <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto">
        {ready ? <DownloadButton r={r} size="md" /> : null}
        <ButtonLink href={`/recetarios/${r.slug}`} variant="ghost">
          Ver contenido
        </ButtonLink>
      </div>
    </article>
  );
}
