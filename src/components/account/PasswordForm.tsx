"use client";

import { useState, type FormEvent } from "react";

import { PasswordRules } from "@/components/auth/PasswordRules";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/Field";
import { useNotice } from "@/components/ui/Notice";
import { MSG, isPasswordTooLong, isPasswordValid } from "@/lib/validation";

type Errors = { current?: string; next?: string; confirm?: string };

/** Cambio de contraseña: pide la actual, aplica las reglas del registro y cierra las demás sesiones. */
export function PasswordForm() {
  const { notify } = useNotice();
  const [next, setNext] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const current = String(data.get("current") ?? "");
    const found: Errors = {};
    if (!current) found.current = MSG.passwordRequired;
    if (!isPasswordValid(next) || isPasswordTooLong(next)) found.next = MSG.passwordWeak;
    if (next !== String(data.get("confirm") ?? "")) found.confirm = MSG.passwordMismatch;
    setErrors(found);
    if (Object.keys(found).length) return;

    setFormError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/account/password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ current, next }) });
      const body = (await res.json()) as { message?: string };
      if (!res.ok) {
        setFormError(body.message ?? "No hemos podido cambiar la contraseña.");
        return;
      }
      form.reset();
      setNext("");
      notify({ message: "Contraseña cambiada. Cerramos tus otras sesiones." });
    } catch {
      setFormError("No hemos podido conectar. Inténtalo de nuevo en un momento.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-1">
      <PasswordField label="Contraseña actual" name="current" autoComplete="current-password" error={errors.current} />
      <PasswordField label="Contraseña nueva" name="next" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} error={errors.next} />
      <PasswordRules value={next} />
      <PasswordField label="Repite la contraseña nueva" name="confirm" autoComplete="new-password" error={errors.confirm} />
      <Button type="submit" variant="primary" size="lg" className="mt-2" disabled={saving} aria-disabled={saving}>
        {saving ? "Guardando…" : "Cambiar contraseña"}
      </Button>
      {formError ? (
        <p role="alert" className="text-center text-[0.95rem] font-semibold text-magenta">
          {formError}
        </p>
      ) : null}
    </form>
  );
}
