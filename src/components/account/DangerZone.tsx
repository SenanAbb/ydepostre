"use client";

import { useState, type FormEvent, type ReactNode } from "react";

import { useSession } from "@/components/auth/SessionProvider";
import { Button } from "@/components/ui/Button";
import { PasswordField, TextField } from "@/components/ui/Field";
import { MSG } from "@/lib/validation";

import { AccountSection } from "./AccountSection";

type Props = {
  title: string;
  description: ReactNode;
  endpoint: string;
  button: string;
  sending: string;
  /** Aviso que se muestra al salir a la home cuando la acción se completa. */
  done: string;
  /** Si es true pide además escribir ELIMINAR. */
  typeToConfirm?: boolean;
};

/** Una acción destructiva: explica sus efectos, reconfirma con la contraseña y llama al servidor. */
function DangerAction({ title, description, endpoint, button, sending, done, typeToConfirm }: Props) {
  const { leave } = useSession();
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const password = String(data.get("password") ?? "");
    const confirm = String(data.get("confirm") ?? "").trim();
    const found: typeof errors = {};
    if (!password) found.password = MSG.passwordRequired;
    if (typeToConfirm && confirm !== "ELIMINAR") found.confirm = "Escribe ELIMINAR, en mayúsculas, para confirmar.";
    setErrors(found);
    setFormError(null);
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password, confirm }) });
      const body = (await res.json()) as { message?: string };
      if (!res.ok) return setFormError(body.message ?? "No hemos podido completarlo. Inténtalo de nuevo.");
      await leave(done);
    } catch {
      setFormError("No hemos podido conectar. Inténtalo de nuevo en un momento.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label={title} className="rounded-(--radius-card) border-2 border-magenta/40 bg-crema-50 p-5 sm:p-7">
      <h2 className="text-h3 font-bold text-magenta">{title}</h2>
      <div className="mt-2 space-y-2 text-[0.95rem] text-ink-soft">{description}</div>
      <form onSubmit={onSubmit} noValidate className="mt-5 grid gap-1">
        <PasswordField label="Tu contraseña" name="password" autoComplete="current-password" error={errors.password} />
        {typeToConfirm ? <TextField label="Escribe ELIMINAR para confirmar" name="confirm" autoComplete="off" error={errors.confirm} /> : null}
        <Button type="submit" variant="sell" size="lg" className="mt-2" disabled={busy} aria-disabled={busy}>
          {busy ? sending : button}
        </Button>
        {formError ? (
          <p role="alert" className="text-center text-[0.95rem] font-semibold text-magenta">
            {formError}
          </p>
        ) : null}
      </form>
    </section>
  );
}

/** Zona de peligro de la cuenta: suspender (reversible, inmediato) y solicitar la eliminación definitiva (la resuelve un admin). */
export function DangerZone() {
  return (
    <div className="grid gap-6">
      <AccountSection title="Zona de peligro" lead="Estas acciones cierran tu sesión en todos tus dispositivos. Léelas con calma.">
        <p className="text-[0.95rem] text-ink-soft">Si solo quieres descansar un tiempo, suspende la cuenta: no pierdes nada. Si quieres que borremos tus datos, solicita la eliminación.</p>
      </AccountSection>

      <DangerAction
        title="Suspender mi cuenta"
        endpoint="/api/account/deactivate"
        button="Suspender mi cuenta"
        sending="Suspendiendo…"
        done="Tu cuenta está suspendida. Cuando quieras volver, entra con tu correo y contraseña y podrás reactivarla."
        description={
          <>
            <p>Cierra tu sesión y deja de enviarte novedades. No se borra nada: tus recetarios y compras se quedan como están.</p>
            <p>Para reactivarla basta con volver a entrar con tu correo y contraseña.</p>
          </>
        }
      />

      <DangerAction
        title="Eliminar mi cuenta y mis datos"
        endpoint="/api/account/deletion-request"
        button="Solicitar la eliminación"
        sending="Enviando solicitud…"
        typeToConfirm
        done="Hemos recibido tu solicitud de eliminación y suspendido tu cuenta. Te escribiremos cuando esté resuelta (máximo 30 días)."
        description={
          <>
            <p>
              Un administrador revisará tu solicitud y, en un máximo de <strong>30 días</strong>, borrará tu nombre, apellidos, correo, teléfono y contraseña. Te avisaremos por correo.
            </p>
            <p>
              Por obligación legal conservamos el registro de tus compras y pagos, pero de forma <strong>anónima</strong>: ya no podrán relacionarse contigo. Perderás el acceso a tus recetarios.
            </p>
            <p>Al solicitarla, tu cuenta se suspende. Hasta que se resuelva puedes cancelarla entrando de nuevo y reactivando la cuenta.</p>
          </>
        }
      />
    </div>
  );
}
