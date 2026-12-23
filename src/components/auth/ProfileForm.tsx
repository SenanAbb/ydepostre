"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { useNotice } from "@/components/ui/Notice";
import { validatePerson, type PersonErrors } from "@/lib/validation";

import { PersonFields } from "./PersonFields";
import { useSession } from "./SessionProvider";

/** Edición de los datos personales de la cuenta (el correo se cambiará con su propio flujo de verificación). */
export function ProfileForm() {
  const { user, updateProfile } = useSession();
  const { notify } = useNotice();
  const [errors, setErrors] = useState<PersonErrors>({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  if (!user) return null;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next = validatePerson(data);
    setErrors(next);
    if (Object.keys(next).length) return;

    setFormError(null);
    setSaving(true);
    const result = await updateProfile({
      name: String(data.get("name")).trim(),
      lastName1: String(data.get("lastName1")).trim(),
      lastName2: String(data.get("lastName2")).trim(),
      phone: String(data.get("phone")).trim(),
    });
    setSaving(false);
    if (result.ok) notify({ message: "¡Datos guardados!" });
    else setFormError(result.message);
  }

  const missingSurnames = !user.lastName1 || !user.lastName2;
  return (
    <form onSubmit={onSubmit} noValidate className="mt-6 grid w-full gap-1 text-left">
      {missingSurnames ? (
        <p role="status" className="mb-2 rounded-2xl bg-gold-300/40 px-4 py-3 text-sm font-semibold text-cobalt-900">
          Completa tus apellidos para terminar tu perfil.
        </p>
      ) : null}
      <PersonFields errors={errors} defaults={user} />
      <Button type="submit" variant="primary" size="lg" className="mt-2" disabled={saving} aria-disabled={saving}>
        {saving ? "Guardando…" : "Guardar cambios"}
      </Button>
      {formError ? (
        <p role="alert" className="text-center text-[0.95rem] font-semibold text-magenta">
          {formError}
        </p>
      ) : null}
    </form>
  );
}
