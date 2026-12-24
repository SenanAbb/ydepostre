import { z } from "zod";

import { isSameOrigin, json } from "@/lib/auth/request";
import { getActiveSession } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { confirmCheckoutSession } from "@/lib/payments/service";

const body = z.object({ sessionId: z.string().min(10).max(200) });

/** Al volver de Stripe: sincroniza el pago con Stripe (no depende de que el webhook haya llegado). Solo sobre pagos del propio usuario. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ error: "forbidden" }, { status: 403 });
  const session = await getActiveSession();
  if (!session) return json({ error: "unauthorized" }, { status: 401 });
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid" }, { status: 400 });
  const own = await db.payment.count({ where: { providerRef: parsed.data.sessionId, userId: session.user.id } });
  if (!own) return json({ error: "not_found" }, { status: 404 });
  return json(await confirmCheckoutSession(parsed.data.sessionId));
}
