import Link from "next/link";

import { Button } from "@/components/ui/Button";
import { CookieIcon } from "@/components/ui/Icons";
import type { Consent } from "@/lib/consent";

type Props = { current: Consent | null | undefined; onAccept: () => void; onReject: () => void };

/**
 * Aviso de cookies. Aceptar y rechazar pesan igual (mismo tamaño y a la vez): rechazar es tan fácil como aceptar.
 * No bloquea la página (región, no modal). Solo se pregunta por la analítica; las cookies técnicas no necesitan permiso.
 */
export function CookieBanner({ current, onAccept, onReject }: Props) {
  return (
    <section
      aria-label="Aviso de cookies"
      className="enter fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-[70] rounded-3xl border border-ink/10 bg-crema-50 p-5 shadow-lift sm:inset-x-auto sm:bottom-5 sm:left-5 sm:max-w-[26rem]"
    >
      <div className="flex items-start gap-3">
        <CookieIcon className="mt-0.5 size-7 shrink-0 text-magenta" />
        <div>
          <h2 className="text-[1.05rem] font-bold text-cobalt">Cookies</h2>
          <p className="mt-1 text-[0.92rem] leading-snug text-ink-soft">
            Uso cookies técnicas para que la web funcione y, si me dejas, de analítica para saber qué recetarios gustan
            más y mejorar. Tú eliges.{" "}
            <Link href="/cookies" className="font-semibold text-cobalt underline underline-offset-2">
              Más información
            </Link>
            .
          </p>
          {current ? (
            <p className="mt-1 text-[0.85rem] text-ink-soft">
              Ahora tienes la analítica {current.analytics ? "aceptada" : "rechazada"}.
            </p>
          ) : null}
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button variant="ghost" onClick={onReject} className="min-h-11 px-4">
          Rechazar
        </Button>
        <Button variant="primary" onClick={onAccept} className="min-h-11 px-4">
          Aceptar
        </Button>
      </div>
    </section>
  );
}
