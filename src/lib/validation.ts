/** Validaciones de formulario compartidas (solo front; el servidor volverá a validar). */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PASSWORD_MIN = 8;

export const MSG = {
  email: "Escribe un correo válido, por ejemplo tu@correo.com.",
  name: "Dinos cómo te llamas.",
  lastName1: "Escribe tu primer apellido.",
  lastName2: "Escribe tu segundo apellido.",
  phone: "Escribe un teléfono válido con prefijo, por ejemplo +58 412 5551234.",
  passwordRequired: "Escribe tu contraseña.",
  passwordWeak: "Tu contraseña aún no cumple los requisitos.",
  passwordMismatch: "Las contraseñas no coinciden.",
} as const;

/** Requisitos de contraseña para crear cuenta (el servidor aplicará las mismas reglas). */
export const PASSWORD_RULES = [
  { id: "length", label: `Al menos ${PASSWORD_MIN} caracteres`, test: (v: string) => v.length >= PASSWORD_MIN },
  { id: "letter", label: "Una letra", test: (v: string) => /\p{L}/u.test(v) },
  { id: "number", label: "Un número", test: (v: string) => /\d/.test(v) },
] as const;

export const isPasswordValid = (v: string) => PASSWORD_RULES.every((r) => r.test(v));

/** bcrypt solo mira los primeros 72 BYTES: más largo se rechaza en lugar de truncarlo en silencio. */
export const PASSWORD_MAX_BYTES = 72;
export const isPasswordTooLong = (v: string) => new TextEncoder().encode(v).length > PASSWORD_MAX_BYTES;

/** Contraseña aceptable para guardar: cumple los requisitos y bcrypt no la truncaría. Misma regla en cliente y servidor. */
export const isPasswordAcceptable = (v: string) => isPasswordValid(v) && !isPasswordTooLong(v);

export const NAME_MAX = 80;

/**
 * Teléfono opcional en formato internacional. Quita espacios, guiones, puntos y paréntesis, convierte "00" en "+"
 * y exige de 7 a 15 dígitos. Devuelve el número normalizado o `null` si no es válido.
 */
export function normalizePhone(raw: string): string | null {
  const compact = raw.replace(/[\s().-]/g, "").replace(/^00/, "+");
  return /^\+?\d{7,15}$/.test(compact) ? compact : null;
}

export type PersonErrors = { name?: string; lastName1?: string; lastName2?: string; phone?: string };

/** Valida los datos personales de un formulario (registro y perfil). El servidor repite las mismas reglas. */
export function validatePerson(data: FormData): PersonErrors {
  const text = (k: string) => String(data.get(k) ?? "").trim();
  const errors: PersonErrors = {};
  if (!text("name")) errors.name = MSG.name;
  if (!text("lastName1")) errors.lastName1 = MSG.lastName1;
  if (!text("lastName2")) errors.lastName2 = MSG.lastName2;
  if (text("phone") && !normalizePhone(text("phone"))) errors.phone = MSG.phone;
  return errors;
}
