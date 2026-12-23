"use client";

import { useState } from "react";

import { useNotice } from "@/components/ui/Notice";

import { useSession } from "./SessionProvider";

/**
 * Advertencia discreta para cuentas con el correo sin confirmar: pueden entrar, pero no comprar.
 * No renderiza nada si hay sesión verificada o no hay sesión. Incluye "reenviar el correo".
 */
export function UnverifiedWarning({ className }: { className?: string }) {
  const { user, resendVerification } = useSession();
  const { notify } = useNotice();
  const [sending, setSending] = useState(false);

  if (!user || user.emailVerified) return null;

  async function resend() {
    setSending(true);
    const result = await resendVerification();
    setSending(false);
    notify({ message: result.message });
  }

  return (
    <div role="status" className={`rounded-2xl bg-gold-300/40 px-4 py-3 text-sm text-cobalt-900 ${className ?? ""}`}>
      <p className="font-semibold">Confirma tu correo para poder comprar</p>
      <p className="mt-1">
        Te escribimos a <strong className="break-all">{user.email}</strong>. Mientras tanto puedes explorar el catálogo.
      </p>
      <button
        type="button"
        onClick={resend}
        disabled={sending}
        className="mt-1 inline-flex min-h-11 items-center font-semibold text-cobalt underline underline-offset-2"
      >
        {sending ? "Enviando…" : "Reenviar el correo"}
      </button>
    </div>
  );
}
