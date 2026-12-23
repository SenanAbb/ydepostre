"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { CheckField, PasswordField, TextField } from "@/components/ui/Field";
import { EMAIL_RE, MSG, isPasswordValid, validatePerson, type PersonErrors } from "@/lib/validation";

import { useSession } from "./SessionProvider";
import { PersonFields } from "./PersonFields";
import { AuthHeading, AuthSuccess, SwitchLink } from "./AuthPanel";
import { PasswordRules } from "./PasswordRules";
import type { AuthViewProps } from "./types";

type Errors = PersonErrors & { email?: string; password?: string; confirm?: string; terms?: string };

const link = "font-semibold text-cobalt underline underline-offset-2";

/**
 * Crear cuenta: valida en cliente (el servidor repite las mismas reglas), crea la cuenta, abre sesión y
 * el servidor envía el correo de verificación. La suscripción a novedades es una casilla aparte, sin marcar y
 * opcional: nunca va ligada a crear la cuenta.
 */
export function RegisterForm({ titleId, onSwitch, onClose }: AuthViewProps) {
  const [errors, setErrors] = useState<Errors>({});
  const [password, setPassword] = useState("");
  const { signUp } = useSession();
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState<{ emailSent: boolean } | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next: Errors = validatePerson(data);
    if (!EMAIL_RE.test(String(data.get("email") ?? "").trim())) next.email = MSG.email;
    if (!isPasswordValid(password)) next.password = MSG.passwordWeak;
    if (password !== String(data.get("confirm") ?? "")) next.confirm = MSG.passwordMismatch;
    if (!data.get("terms")) next.terms = "Necesitas aceptar para crear tu cuenta.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setFormError(null);
    setSending(true);
    const result = await signUp({
      name: String(data.get("name")).trim(),
      lastName1: String(data.get("lastName1")).trim(),
      lastName2: String(data.get("lastName2")).trim(),
      phone: String(data.get("phone")).trim(),
      email: String(data.get("email")).trim(),
      password,
      newsletter: Boolean(data.get("newsletter")),
    });
    setSending(false);
    if (result.ok) setDone({ emailSent: result.emailSent });
    else setFormError(result.message);
  }

  if (done) {
    return (
      <AuthSuccess
        id={titleId}
        title="¡Bienvenida a la familia!"
        text={
          done.emailSent
            ? "Te hemos enviado un correo para confirmar tu cuenta. Revisa también la carpeta de spam."
            : "Tu cuenta está creada, pero no hemos podido enviar el correo de confirmación. Pídelo de nuevo desde tu perfil."
        }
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
        <PersonFields errors={errors} />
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
        <Button type="submit" variant="sell" size="lg" className="mt-2" disabled={sending} aria-disabled={sending}>
          {sending ? "Creando tu cuenta…" : "Crear cuenta"}
        </Button>
        {formError ? (
          <p role="alert" className="text-center text-[0.95rem] font-semibold text-magenta">
            {formError}
          </p>
        ) : null}
      </form>
      <p className="mt-4 text-center text-[0.95rem] text-ink-soft">
        ¿Ya tienes cuenta? <SwitchLink onClick={() => onSwitch("login")}>Entra</SwitchLink>
      </p>
    </div>
  );
}
