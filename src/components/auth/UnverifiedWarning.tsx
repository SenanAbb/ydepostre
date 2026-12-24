"use client";

import { useEffect, useState } from "react";

import { useNotice } from "@/components/ui/Notice";
import { getJson } from "@/lib/api-client";

import { useSession } from "./SessionProvider";

/**
 * Advertencia discreta para cuentas con el correo sin confirmar: pueden entrar, pero no comprar.
 * No renderiza nada si hay sesión verificada o no hay sesión. Incluye "reenviar el correo".
 */
export function UnverifiedWarning({ className }: { className?: string }) {
  const { user, resendVerification } = useSession();
  const { notify } = useNotice();
  const [sending, setSending] = useState(false);
  // Momento (ms) en que se podrá pedir otro correo, y reloj que se actualiza cada segundo mientras dure la espera.
  const [until, setUntil] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const pending = Boolean(user && !user.emailVerified);

  useEffect(() => {
    if (!pending) return;
    let alive = true;
    void getJson<{ retryAfter: number }>("/api/auth/resend-verification").then((res) => {
      if (!alive || !res.ok || !res.data.retryAfter) return;
      setNow(Date.now());
      setUntil(Date.now() + res.data.retryAfter * 1000);
    });
    return () => {
      alive = false;
    };
  }, [pending]);

  useEffect(() => {
    if (until <= Date.now()) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [until]);

  if (!user || user.emailVerified) return null;

  async function resend() {
    setSending(true);
    const result = await resendVerification();
    setSending(false);
    if (result.retryAfter) {
      setNow(Date.now());
      setUntil(Date.now() + result.retryAfter * 1000);
    }
    notify({ message: result.message });
  }

  const wait = Math.max(0, Math.ceil((until - now) / 1000));
  return (
    <div role="status" className={`rounded-2xl bg-gold-300/40 px-4 py-3 text-sm text-cobalt-900 ${className ?? ""}`}>
      <p className="font-semibold">Confirma tu correo para poder comprar</p>
      <p className="mt-1">
        Te escribimos a <strong className="break-all">{user.email}</strong>. Mientras tanto puedes explorar el catálogo.
      </p>
      <button
        type="button"
        onClick={resend}
        disabled={sending || wait > 0}
        className="mt-1 inline-flex min-h-11 items-center font-semibold text-cobalt underline underline-offset-2 disabled:no-underline disabled:opacity-70"
      >
        {sending ? "Enviando…" : wait > 0 ? <><span className="sr-only">Espera un momento para reenviarlo</span><span aria-hidden="true">Podrás reenviarlo en <span className="tnum ml-1">{wait} s</span></span></> : "Reenviar el correo"}
      </button>
    </div>
  );
}
