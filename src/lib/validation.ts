/** Validaciones de formulario compartidas (solo front; el servidor volverá a validar). */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PASSWORD_MIN = 8;

export const MSG = {
  email: "Escribe un correo válido, por ejemplo tu@correo.com.",
  identifier: "Escribe tu correo o usuario.",
  name: "Dinos cómo te llamas.",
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
