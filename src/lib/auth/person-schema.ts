import { z } from "zod";

import { NAME_MAX, normalizePhone } from "@/lib/validation";

const required = z.string().trim().min(1).max(NAME_MAX);

/** Datos personales (registro y perfil). El teléfono es opcional: vacío = sin teléfono; si hay, se guarda normalizado. */
export const PersonSchema = z.object({
  name: required,
  lastName1: required,
  lastName2: required,
  phone: z
    .string()
    .trim()
    .max(40)
    .nullish()
    .transform((v, ctx) => {
      if (!v) return null;
      const phone = normalizePhone(v);
      if (!phone) ctx.addIssue({ code: "custom", message: "phone" });
      return phone;
    }),
});
