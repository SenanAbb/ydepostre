"use client";

import { useEffect, useId, useRef, useState } from "react";

import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";

export type Quota = { max: number; remaining: number; resetAt: string | null; serverNow: string };

/** Milisegundos hasta `resetAt` medidos con el reloj del servidor (no el del dispositivo, que puede ir desajustado). */
export function msUntilReset(q: Quota, fetchedAt: number): number {
  if (!q.resetAt) return 0;
  const left = new Date(q.resetAt).getTime() - new Date(q.serverNow).getTime();
  return left - (Date.now() - fetchedAt);
}

function clock(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
}

/** Hueco de carga con la forma final (puntos + línea de texto), para que nada salte al llegar el cupo. */
export function DownloadQuotaSkeleton() {
  return (
    <div role="status" aria-busy="true" className="grid gap-2">
      <span className="sr-only">Cargando tus descargas…</span>
      <Skeleton className="h-3 w-24 rounded-full" />
      <Skeleton className="h-4 w-48" />
    </div>
  );
}

/**
 * Cupo diario de descargas: un punto por descarga (lleno = disponible), cuántas quedan, cuenta atrás hasta que se repone
 * una y un «?» que explica el porqué. `onExpire` se llama al llegar la cuenta a cero para pedir el cupo actualizado.
 */
export function DownloadQuota({ quota, fetchedAt, onExpire }: { quota: Quota; fetchedAt: number; onExpire: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  const [open, setOpen] = useState(false);
  const infoId = useId();
  const mouse = useRef(false); // el último puntero sobre el «?» fue un ratón (en escritorio el texto sale al pasar por encima)
  const left = msUntilReset(quota, fetchedAt);
  const counting = quota.resetAt !== null && quota.remaining < quota.max;

  useEffect(() => {
    if (!counting) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [counting]);

  useEffect(() => {
    if (counting && left <= 0) onExpire();
  }, [counting, left, onExpire, now]);

  const none = quota.remaining === 0;
  return (
    <div className="relative grid gap-1.5 text-sm text-ink-soft">
      <div className="flex items-center gap-2">
        <span role="img" aria-label={`${quota.remaining} de ${quota.max} descargas disponibles`} className="flex items-center gap-1.5">
          {Array.from({ length: quota.max }, (_, i) => (
            <span key={i} aria-hidden="true" className={cn("size-2.5 rounded-full border-2 border-cobalt transition-colors duration-300", i < quota.remaining ? "bg-cobalt" : "bg-transparent opacity-50")} />
          ))}
        </span>
        <span className={cn("font-semibold", none && "text-magenta")}>
          {none ? "Sin descargas por ahora" : `${quota.remaining} de ${quota.max} descargas hoy`}
        </span>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={infoId}
          aria-label="¿Por qué hay un límite de descargas?"
          onPointerEnter={(e) => {
            mouse.current = e.pointerType === "mouse";
            if (mouse.current) setOpen(true);
          }}
          onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(false)}
          // Con ratón lo gobierna el hover; con táctil o teclado (detail 0) el botón alterna.
          onClick={(e) => (mouse.current && e.detail > 0 ? undefined : setOpen((o) => !o))}
          onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
          className="relative grid size-6 shrink-0 cursor-pointer place-items-center rounded-full border-2 border-current text-[0.75rem] font-bold leading-none text-cobalt after:absolute after:-inset-2.5 after:content-['']"
        >
          ?
        </button>
      </div>

      {counting ? (
        <p>
          {none ? "Podrás descargar de nuevo en " : "Se repone una descarga en "}
          <time dateTime={quota.resetAt ?? undefined} className="font-semibold tabular-nums text-ink">{clock(left)}</time>
        </p>
      ) : null}

      {open ? (
        <p
          id={infoId}
          role="note"
          className="rounded-2xl bg-cobalt/10 p-3 leading-relaxed text-ink [@media(hover:hover)]:absolute [@media(hover:hover)]:left-0 [@media(hover:hover)]:top-9 [@media(hover:hover)]:z-20 [@media(hover:hover)]:w-[min(26rem,100%)] [@media(hover:hover)]:bg-crema-50 [@media(hover:hover)]:shadow-[var(--shadow-card)] [@media(hover:hover)]:ring-1 [@media(hover:hover)]:ring-cobalt/20"
        >
          Cada recetario es trabajo artesanal y tu copia es <strong>personal</strong>: lleva una marca de agua tenue con tu nombre y tu correo, y un código que nos permite
          saber de quién es. Para protegerla, puedes pedir hasta {quota.max} descargas cada 24 horas; cada una se repone 24 horas después de usarla. Con una vez
          que la guardes en tu dispositivo, la tienes para siempre.
        </p>
      ) : null}
    </div>
  );
}
