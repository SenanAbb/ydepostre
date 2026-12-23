"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { CheckField, PasswordField, TextField } from "@/components/ui/Field";
import { useMockRequest } from "@/hooks/useMockRequest";
import { EMAIL_RE, MSG, isPasswordValid } from "@/lib/validation";

import { AuthHeading, AuthSuccess, SwitchLink } from "./AuthPanel";
import { PasswordRules } from "./PasswordRules";
import type { AuthViewProps } from "./types";

type Errors = { name?: string; email?: string; password?: string; confirm?: string; terms?: string };

const link = "font-semibold text-cobalt underline underline-offset-2";

/**
 * Crear cuenta (solo front).
 * PENDIENTE DE BACK — flujo "auth-register": crear usuario, hash de contraseña, verificación de correo,
 * guardar consentimientos con fecha y versión del texto (RGPD). La suscripción a novedades es una
 * casilla aparte, sin marcar y opcional: nunca va ligada a crear la cuenta.
 * Ver docs/flujos-pendientes-back.md.
 */
export function RegisterForm({ titleId, onSwitch, onClose }: AuthViewProps) {
  const [errors, setErrors] = useState<Errors>({});
  const [password, setPassword] = useState("");
  const { status, send } = useMockRequest();

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next: Errors = {};
    if (!String(data.get("name") ?? "").trim()) next.name = MSG.name;
    if (!EMAIL_RE.test(String(data.get("email") ?? "").trim())) next.email = MSG.email;
    if (!isPasswordValid(password)) next.password = MSG.passwordWeak;
    if (password !== String(data.get("confirm") ?? "")) next.confirm = MSG.passwordMismatch;
    if (!data.get("terms")) next.terms = "Necesitas aceptar para crear tu cuenta.";
    setErrors(next);
    if (!Object.keys(next).length) send();
  }

  if (status === "done") {
    return (
      <AuthSuccess
        id={titleId}
        title="¡Bienvenida a la familia!"
        text="Te hemos enviado un correo para confirmar tu cuenta. Revisa también la carpeta de spam."
        onClose={onClose}
      />
    );
  }

  return (
    <div className="enter">
      <AuthHeading
        id={titleId}
        title={<>Crea tu <span className="script text-magenta">cuenta</span></>}
        lead="Guarda tus recetarios y descárgalos cuando quieras, desde el móvil o el ordenador."
      />
      <form onSubmit={onSubmit} noValidate className="mt-5 grid gap-1">
        <TextField label="Nombre" name="name" autoComplete="given-name" placeholder="¿Cómo te llamas?" error={errors.name} />
        <TextField label="Correo" name="email" type="email" autoComplete="email" inputMode="email" placeholder="tu@correo.com" error={errors.email} />
        <PasswordField label="Contraseña" name="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
        <PasswordRules value={password} />
        <PasswordField label="Repite la contraseña" name="confirm" autoComplete="new-password" error={errors.confirm} />
        <CheckField
          name="terms"
          error={errors.terms}
          label={
            <>
              He leído y acepto el <a href="/aviso-legal" className={link}>aviso legal</a> y la{" "}
              <a href="/privacidad" className={link}>política de privacidad</a>.
            </>
          }
        />
        <CheckField name="newsletter" label="Quiero recibir avisos de nuevos recetarios y novedades por email (opcional)." />
        <Button type="submit" variant="sell" size="lg" className="mt-2" disabled={status === "sending"} aria-disabled={status === "sending"}>
          {status === "sending" ? "Creando tu cuenta…" : "Crear cuenta"}
        </Button>
      </form>
      <p className="mt-4 text-center text-[0.95rem] text-ink-soft">
        ¿Ya tienes cuenta? <SwitchLink onClick={() => onSwitch("login")}>Entra</SwitchLink>
      </p>
    </div>
  );
}
