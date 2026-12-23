"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { useMockRequest } from "@/hooks/useMockRequest";
import { EMAIL_RE, MSG } from "@/lib/validation";

import { AuthHeading, AuthSuccess, SwitchLink } from "./AuthPanel";
import type { AuthViewProps } from "./types";

/**
 * Recuperar contraseña (solo front).
 * PENDIENTE DE BACK — flujo "auth-password-reset": enviar enlace de un solo uso y caducidad corta;
 * responder SIEMPRE igual exista o no el correo (evita enumerar usuarios); pantalla de nueva contraseña.
 * Ver docs/flujos-pendientes-back.md.
 */
export function ForgotForm({ titleId, onSwitch, onClose }: AuthViewProps) {
  const [error, setError] = useState<string>();
  const { status, send } = useMockRequest();

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    const invalid = !EMAIL_RE.test(email);
    setError(invalid ? MSG.email : undefined);
    if (!invalid) send();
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
