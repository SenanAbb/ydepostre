import { z } from "zod";

import { clientIp, isSameOrigin, json } from "@/lib/auth/request";
import { getSessionUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { LEGAL_VERSION, MARKETING_TEXT, MARKETING_WITHDRAW_TEXT } from "@/lib/legal";

const HISTORY = 5;

/** Estado de las comunicaciones comerciales de la cuenta: consentimiento actual + últimos cambios (RGPD: transparencia). */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return json({ error: "unauthorized" }, { status: 401 });

  const rows = await db.consent.findMany({
    where: { userId: user.id, type: "marketing" },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: HISTORY,
    select: { granted: true, source: true, createdAt: true },
  });
  return json({ marketing: rows[0]?.granted ?? false, history: rows });
}

const Body = z.object({ marketing: z.boolean() });

/** Da o retira el consentimiento comercial. Cada cambio es una fila nueva en `consents` (el histórico no se edita). */
export async function PUT(request: Request) {
  if (!isSameOrigin(request)) return json({ error: "forbidden" }, { status: 403 });
  const user = await getSessionUser();
  if (!user) return json({ error: "unauthorized" }, { status: 401 });
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid_data" }, { status: 400 });
  const { marketing } = parsed.data;

  const last = await db.consent.findFirst({ where: { userId: user.id, type: "marketing" }, orderBy: [{ createdAt: "desc" }, { id: "desc" }], select: { granted: true } });
  if ((last?.granted ?? false) !== marketing) {
    await db.consent.create({
      data: {
        userId: user.id,
        type: "marketing",
        granted: marketing,
        documentVersion: LEGAL_VERSION,
        textSnapshot: marketing ? MARKETING_TEXT : MARKETING_WITHDRAW_TEXT,
        source: "perfil",
        ip: clientIp(request),
      },
    });
  }
  return json({ marketing });
}
