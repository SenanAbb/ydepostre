import { TextField } from "@/components/ui/Field";
import type { PersonErrors } from "@/lib/validation";

type Defaults = { name?: string; lastName1?: string; lastName2?: string; phone?: string | null };

/** Datos personales (nombre, dos apellidos y teléfono opcional): los usan el registro y el perfil. */
export function PersonFields({ errors, defaults }: { errors: PersonErrors; defaults?: Defaults }) {
  return (
    <>
      <TextField label="Nombre" name="name" autoComplete="given-name" placeholder="¿Cómo te llamas?" defaultValue={defaults?.name} error={errors.name} maxLength={80} />
      <TextField label="Primer apellido" name="lastName1" autoComplete="family-name" defaultValue={defaults?.lastName1} error={errors.lastName1} maxLength={80} />
      <TextField label="Segundo apellido" name="lastName2" autoComplete="additional-name" defaultValue={defaults?.lastName2} error={errors.lastName2} maxLength={80} />
      <TextField
        label="Teléfono (opcional)"
        name="phone"
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        placeholder="+58 412 5551234"
        defaultValue={defaults?.phone ?? ""}
        error={errors.phone}
        hint="Con prefijo del país. Solo lo usaremos para avisarte de tus pedidos."
        maxLength={40}
      />
    </>
  );
}
