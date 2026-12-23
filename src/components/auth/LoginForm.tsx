"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { PasswordField, TextField } from "@/components/ui/Field";
import { EMAIL_RE, MSG } from "@/lib/validation";

import { AuthHeading, SwitchLink } from "./AuthPanel";
import { useSession } from "./SessionProvider";
import type { AuthViewProps } from "./types";

type Errors = { email?: string; password?: string };

/**
 * Entrar con correo y contraseña: POST /api/auth/login (sesión por cookie httpOnly, límite de intentos y mensaje
 * de error genérico en el servidor). OAuth Google: integración futura. Ver docs/casos-de-uso-cuenta-y-compra.md (F1).
 */
export function LoginForm({ titleId, onSwitch, onClose }: AuthViewProps) {
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string>();
  const [sending, setSending] = useState(false);
  const [suspended, setSuspended] = useState<{ email: string; password: string } | null>(null);
  const { signIn, reactivate } = useSession();
  const router = useRouter();

  /** Entrar siempre lleva a la home, con la app refrescada (sin pantalla intermedia: la bienvenida se anima en la página). */
  function finish() {
    onClose();
    router.push("/");
    router.refresh();
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next: Errors = {};
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    if (!EMAIL_RE.test(email)) next.email = MSG.email;
    if (!password) next.password = MSG.passwordRequired;
    setErrors(next);
    setFormError(undefined);
    setSuspended(null);
    if (Object.keys(next).length) return;

    setSending(true);
    const result = await signIn(email, password);
    setSending(false);
    if (!result.ok) {
      if (result.suspended) setSuspended({ email, password });
      return setFormError(result.message);
    }
    finish();
  }

  async function onReactivate() {
    if (!suspended) return;
    setSending(true);
    const result = await reactivate(suspended.email, suspended.password);
    setSending(false);
    if (!result.ok) return setFormError(result.message);
    finish();
  }

  return (
    <div className="enter">
      <AuthHeading id={titleId} title={<>Entra a tu <span className="script text-magenta">cuenta</span></>} lead="Tus recetarios y compras, siempre a mano." />
      <form onSubmit={onSubmit} noValidate className="mt-5 grid gap-1">
        <TextField label="Correo electrónico" name="email" type="email" autoComplete="email" placeholder="tu@correo.com" error={errors.email} />
        <PasswordField label="Contraseña" name="password" autoComplete="current-password" error={errors.password} />
        <div className="-mt-1 mb-2 text-right text-sm">
          <SwitchLink onClick={() => onSwitch("forgot")}>¿Olvidaste tu contraseña?</SwitchLink>
        </div>
        {formError ? (
          <p role="alert" className="mb-1 rounded-2xl bg-magenta/10 px-4 py-2.5 text-center text-[0.9rem] font-medium text-magenta">
            {formError}
          </p>
        ) : null}
        {suspended ? (
          <Button type="button" variant="sell" size="lg" disabled={sending} aria-disabled={sending} onClick={onReactivate}>
            {sending ? "Reactivando…" : "Reactivar mi cuenta"}
          </Button>
        ) : (
          <Button type="submit" variant="primary" size="lg" disabled={sending} aria-disabled={sending}>
            {sending ? "Entrando…" : "Entrar"}
          </Button>
        )}
      </form>
      {/* PLACEHOLDER-PROD: cuentas de prueba (seeds de /db). Solo se muestran en desarrollo. */}
      {process.env.NODE_ENV !== "production" ? (
        <p data-placeholder className="mt-4 rounded-2xl bg-gold-300/30 px-4 py-2 text-center text-[0.85rem] leading-relaxed text-ink">
          Cuentas de prueba (contraseña <b>test</b>):
          <br />
          <b>test@test.com</b> · usuario con recetarios
          <br />
          <b>admin@test.com</b> · administración
        </p>
      ) : null}
      <p className="mt-2 text-center text-[0.95rem] text-ink-soft">
        ¿Aún no tienes cuenta? <SwitchLink onClick={() => onSwitch("register")}>Crea una gratis</SwitchLink>
      </p>
    </div>
  );
}
