import { Prisma } from "@/generated/prisma/client";
import { z } from "zod";

import { PersonSchema } from "@/lib/auth/person-schema";
import { hashPassword } from "@/lib/auth/password";
import { clientIp, isSameOrigin, json, userAgent } from "@/lib/auth/request";
import { completeLogin, toSessionUser } from "@/lib/auth/session";
import { sendVerificationEmail } from "@/lib/auth/verification";
import { db } from "@/lib/db";
import { LEGAL_VERSION, MARKETING_TEXT, TERMS_TEXT } from "@/lib/legal";
import { EMAIL_RE, isPasswordTooLong, isPasswordValid } from "@/lib/validation";

const Body = PersonSchema.extend({
  email: z.string().trim().toLowerCase().max(254).regex(EMAIL_RE),
  password: z.string().refine((p) => isPasswordValid(p) && !isPasswordTooLong(p)),
  terms: z.literal(true),
  newsletter: z.boolean().default(false),
});

/** Cuentas nuevas por IP y hora. */
const MAX_REGISTRATIONS_PER_IP_PER_HOUR = 5;

/**
 * Crea la cuenta, guarda los consentimientos (RGPD), abre sesión y envía el correo de verificación.
 * La cuenta sin verificar puede entrar, pero no comprar (eso lo decide el checkout en servidor).
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ error: "forbidden" }, { status: 403 });

  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid_data", message: "Revisa los datos del formulario." }, { status: 400 });
  const { name, lastName1, lastName2, phone, email, password, newsletter } = parsed.data;
  const ip = clientIp(request);

  if (ip) {
    const since = new Date(Date.now() - 3_600_000);
    const recent = await db.consent.count({ where: { ip, source: "registro", type: "terms", createdAt: { gte: since } } });
    if (recent >= MAX_REGISTRATIONS_PER_IP_PER_HOUR) {
      return json({ error: "too_many_attempts", message: "Demasiados registros desde tu conexión. Inténtalo más tarde." }, { status: 429 });
    }
  }

  const consent = (type: "terms" | "marketing", text: string) => ({ type, granted: true, documentVersion: LEGAL_VERSION, textSnapshot: text, source: "registro", ip });
  let user;
  try {
    user = await db.user.create({
      data: {
        name,
        lastName1,
        lastName2,
        phone,
        email,
        passwordHash: await hashPassword(password),
        consents: { create: [consent("terms", TERMS_TEXT), ...(newsletter ? [consent("marketing", MARKETING_TEXT)] : [])] },
      },
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return json({ error: "email_taken", message: "Ya existe una cuenta con ese correo. Prueba a entrar." }, { status: 409 });
    }
    throw e;
  }

  await completeLogin(user.id, email, { ip, userAgent: userAgent(request) });

  // Si el correo falla la cuenta ya existe: la usuaria puede pedir otro desde el aviso de "verifica tu correo".
  const emailSent = await sendVerificationEmail(user, ip).then(
    (r) => r === "sent",
    (e) => {
      console.error("No se pudo enviar el correo de verificación:", e);
      return false;
    },
  );
  return json({ user: toSessionUser(user), emailSent }, { status: 201 });
}
