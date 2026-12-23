"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { PasswordField, TextField } from "@/components/ui/Field";
import { useMockRequest } from "@/hooks/useMockRequest";
import { authenticate } from "@/lib/fake-auth";
import { MSG } from "@/lib/validation";

import { AuthHeading, SwitchLink } from "./AuthPanel";
import { useSession } from "./SessionProvider";
import type { AuthViewProps } from "./types";

type Errors = { identifier?: string; password?: string };

/**
 * Entrar con correo y contraseña (solo front).
 * PENDIENTE DE BACK — flujo "auth-login": verificar credenciales, crear sesión, limitar intentos,
 * mensaje de error genérico (sin revelar si el correo existe). OAuth Google: integración futura.
 * Ver docs/flujos-pendientes-back.md.
 */
export function LoginForm({ titleId, onSwitch, onClose }: AuthViewProps) {
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string>();
  const { status, send } = useMockRequest();
  const { signIn } = useSession();

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next: Errors = {};
    const identifier = String(data.get("identifier") ?? "").trim();
    const password = String(data.get("password") ?? "");
    if (!identifier) next.identifier = MSG.identifier;
    if (!password) next.password = MSG.passwordRequired;
    setErrors(next);
    setFormError(undefined);
    if (Object.keys(next).length) return;

    send(() => {
      const user = authenticate(identifier, password);
      if (!user) {
        setFormError("Usuario o contraseña incorrectos.");
        return false;
      }
      signIn(user);
      onClose(); // sin pantalla intermedia: la bienvenida se anima en la página
    });
  }

  return (
    <div className="enter">
      <AuthHeading id={titleId} title={<>Entra a tu <span className="script text-magenta">cuenta</span></>} lead="Tus recetarios y compras, siempre a mano." />
      <form onSubmit={onSubmit} noValidate className="mt-5 grid gap-1">
        <TextField label="Correo o usuario" name="identifier" autoComplete="username" placeholder="tu@correo.com" error={errors.identifier} />
        <PasswordField label="Contraseña" name="password" autoComplete="current-password" error={errors.password} />
        <div className="-mt-1 mb-2 text-right text-sm">
          <SwitchLink onClick={() => onSwitch("forgot")}>¿Olvidaste tu contraseña?</SwitchLink>
        </div>
        {formError ? (
          <p role="alert" className="mb-1 rounded-2xl bg-magenta/10 px-4 py-2.5 text-center text-[0.9rem] font-medium text-magenta">
            {formError}
          </p>
        ) : null}
        <Button type="submit" variant="primary" size="lg" disabled={status !== "idle"} aria-disabled={status !== "idle"}>
          {status === "idle" ? "Entrar" : "Entrando…"}
        </Button>
      </form>
      {/* PLACEHOLDER-PROD: acceso de prueba mientras no hay backend */}
      <p data-placeholder className="mt-4 rounded-2xl bg-gold-300/30 px-4 py-2 text-center text-[0.85rem] leading-relaxed text-ink">
        Acceso de prueba (contraseña <b>test</b>):
        <br />
        usuario <b>test</b> · con recetarios
        <br />
        <b>test@test.com</b> · sin recetarios
      </p>
      <p className="mt-2 text-center text-[0.95rem] text-ink-soft">
        ¿Aún no tienes cuenta? <SwitchLink onClick={() => onSwitch("register")}>Crea una gratis</SwitchLink>
      </p>
    </div>
  );
}
