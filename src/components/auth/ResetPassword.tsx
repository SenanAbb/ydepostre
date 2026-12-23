"use client";

import { FormSkeleton } from "@/components/ui/Skeleton";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { FormError } from "@/components/ui/FormError";
import { PasswordField } from "@/components/ui/Field";
import { CheckIcon } from "@/components/ui/Icons";
import { sendJson } from "@/lib/api-client";
import { isPasswordAcceptable, MSG } from "@/lib/validation";

import { useAuthModal } from "./AuthModal";
import { PasswordRules } from "./PasswordRules";

type Failure = "invalid" | "expired";

/** El token vive solo en esta pestaña (sessionStorage), para que recargar la página no lo pierda tras quitarlo de la URL. */
const TOKEN_KEY = "ydp_reset_token";
const noopSubscribe = () => () => {};
const readStoredToken = () => sessionStorage.getItem(TOKEN_KEY);
const serverStoredToken = () => undefined;

/**
 * Crear contraseña nueva con el token del enlace del correo. Se quita de la barra de direcciones en cuanto se lee
 * (no queda en el historial ni viaja en `Referer`) y se guarda en la pestaña hasta cambiar la contraseña. No se
 * gasta al abrir la página, sino al enviar el formulario; después se entra de nuevo con la contraseña nueva.
 */
export function ResetPassword({ token: urlToken }: { token: string | null }) {
  const { openAuth } = useAuthModal();
  const stored = useSyncExternalStore(noopSubscribe, readStoredToken, serverStoredToken);
  // undefined = aún no se ha podido mirar la pestaña (servidor/hidratación); null = no hay token en ningún sitio.
  const token = urlToken ?? stored;
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [outcome, setOutcome] = useState<"done" | Failure | null>(null);
  const state = outcome ?? (token === undefined ? "checking" : token === null ? "invalid" : "form");

  useEffect(() => {
    if (!urlToken) return;
    sessionStorage.setItem(TOKEN_KEY, urlToken);
    window.history.replaceState(null, "", window.location.pathname);
  }, [urlToken]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!isPasswordAcceptable(password)) next.password = MSG.passwordWeak;
    if (password !== confirm) next.confirm = MSG.passwordMismatch;
    setErrors(next);
    if (Object.keys(next).length || !token) return;

    setFormError(null);
    setSending(true);
    const res = await sendJson<{ status: string }>("/api/auth/reset-password", { token, password });
    const status = res.data.status;
    if (status === "ok" || status === "invalid" || status === "expired") {
      sessionStorage.removeItem(TOKEN_KEY);
      setOutcome(status === "ok" ? "done" : status);
    } else {
      setFormError(res.data.message ?? "No hemos podido cambiar la contraseña. Inténtalo de nuevo.");
    }
    setSending(false);
  }

  if (state === "checking") return <FormSkeleton fields={2} label="Comprobando el enlace…" />;

  if (state === "done") {
    return (
      <EmptyState icon={<CheckIcon className="size-8" />} title="¡Contraseña cambiada!" text="Por seguridad hemos cerrado tus sesiones abiertas. Entra con tu contraseña nueva.">
        <Button variant="primary" size="lg" onClick={() => openAuth("login")}>
          Entrar
        </Button>
      </EmptyState>
    );
  }

  if (state !== "form") {
    return (
      <EmptyState
        icon={<span className="text-3xl font-bold">!</span>}
        title={state === "expired" ? "Este enlace ha caducado" : "Este enlace no es válido"}
        text="Puede que ya lo hayas usado, que haya caducado o que hayas pedido otro más reciente. Pide uno nuevo y te lo enviamos."
      >
        <Button variant="primary" size="lg" onClick={() => openAuth("forgot")}>
          Pedir un enlace nuevo
        </Button>
      </EmptyState>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto grid w-full max-w-md gap-1">
      <p className="mb-3 text-ink-soft">Elige una contraseña nueva para tu cuenta.</p>
      <PasswordField label="Contraseña nueva" name="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
      <PasswordRules value={password} />
      <PasswordField label="Repite la contraseña" name="confirm" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} error={errors.confirm} />
      <Button type="submit" variant="primary" size="lg" className="mt-2" disabled={sending} aria-disabled={sending}>
        {sending ? "Guardando…" : "Guardar contraseña"}
      </Button>
      <FormError message={formError} />
      <p className="mt-3 text-center text-sm text-ink-soft">
        ¿Te has acordado? <Link href="/" className="font-semibold text-cobalt underline underline-offset-2">Volver al inicio</Link>
      </p>
    </form>
  );
}
