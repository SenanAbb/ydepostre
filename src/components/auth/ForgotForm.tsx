"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { EMAIL_RE, MSG } from "@/lib/validation";
import { sendJson } from "@/lib/api-client";

import { AuthHeading, AuthSuccess, SwitchLink } from "./AuthPanel";
import type { AuthViewProps } from "./types";

/**
 * Recuperar contraseña: pide el enlace al servidor. La respuesta es siempre la misma exista o no la cuenta
 * (evita enumerar usuarias), así que la pantalla de éxito tampoco confirma nada.
 */
export function ForgotForm({ titleId, onSwitch, onClose }: AuthViewProps) {
  const [error, setError] = useState<string>();
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    if (!EMAIL_RE.test(email)) return setError(MSG.email);
    setError(undefined);
    setStatus("sending");
    const res = await sendJson("/api/auth/forgot-password", { email });
    if (res.ok) return setStatus("done");
    setError(res.data.message ?? "No hemos podido enviarlo. Inténtalo de nuevo.");
    setStatus("idle");
  }

  if (status === "done") {
    return (
      <AuthSuccess
        id={titleId}
        title="Revisa tu correo"
        text="Si ese correo tiene cuenta, te hemos enviado un enlace para crear una contraseña nueva."
        onClose={onClose}
      />
    );
  }

  return (
    <div className="enter">
      <AuthHeading
        id={titleId}
        title={<>¿Olvidaste tu <span className="script text-magenta">contraseña</span>?</>}
        lead="Escribe tu correo y te enviamos un enlace para crear una nueva."
      />
      <form onSubmit={onSubmit} noValidate className="mt-5 grid gap-1">
        <TextField label="Correo" name="email" type="email" autoComplete="email" inputMode="email" placeholder="tu@correo.com" error={error} />
        <Button type="submit" variant="primary" size="lg" className="mt-2" disabled={status === "sending"} aria-disabled={status === "sending"}>
          {status === "sending" ? "Enviando…" : "Enviarme el enlace"}
        </Button>
      </form>
      <p className="mt-4 text-center text-[0.95rem]">
        <SwitchLink onClick={() => onSwitch("login")}>Volver a entrar</SwitchLink>
      </p>
    </div>
  );
}
