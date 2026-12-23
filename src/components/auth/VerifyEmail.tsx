"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { CheckIcon } from "@/components/ui/Icons";

import { useSession } from "./SessionProvider";

type State = "checking" | "ok" | "invalid" | "expired" | "error";

/** Confirma el correo con el token del enlace (POST al cargar; el token se gasta una sola vez). */
export function VerifyEmail({ token }: { token: string | null }) {
  const { refresh, resendVerification, user } = useSession();
  const [state, setState] = useState<State>(token ? "checking" : "invalid");
  const [resent, setResent] = useState<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    // En desarrollo React monta dos veces: el token solo puede gastarse una.
    if (!token || started.current) return;
    started.current = true;
    fetch("/api/auth/verify-email", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) })
      .then((res) => res.json() as Promise<{ status: "ok" | "invalid" | "expired" }>)
      .then(async ({ status }) => {
        setState(status);
        if (status === "ok") await refresh();
      })
      .catch(() => setState("error"));
  }, [token, refresh]);

  if (state === "checking") {
    return <p role="status" className="text-center text-ink-soft">Confirmando tu correo…</p>;
  }
  if (state === "ok") {
    return (
      <EmptyState icon={<CheckIcon className="size-8" />} title="¡Correo confirmado!" text="Ya puedes comprar tus recetarios y descargarlos cuando quieras.">
        <ButtonLink href="/recetarios" variant="sell" size="lg">
          Ver recetarios
        </ButtonLink>
      </EmptyState>
    );
  }
  const expired = state === "expired";
  return (
    <EmptyState
      icon={<span className="text-3xl font-bold">!</span>}
      title={expired ? "Este enlace ha caducado" : state === "error" ? "No hemos podido confirmarlo" : "Este enlace no es válido"}
      text={
        state === "error"
          ? "Hubo un problema de conexión. Vuelve a abrir el enlace del correo en un momento."
          : "Puede que ya lo hayas usado o que haya caducado. Si has entrado en tu cuenta, te enviamos uno nuevo."
      }
    >
      {user && !user.emailVerified ? (
        <button
          type="button"
          className="btn btn-sell min-h-12"
          onClick={async () => setResent((await resendVerification()).message)}
        >
          Enviarme otro correo
        </button>
      ) : (
        <p className="text-sm text-ink-soft">
          <Link href="/" className="font-semibold text-cobalt underline underline-offset-2">Entra</Link> en tu cuenta para pedir otro.
        </p>
      )}
      {resent ? <p role="status" className="w-full text-sm text-ink-soft">{resent}</p> : null}
    </EmptyState>
  );
}
