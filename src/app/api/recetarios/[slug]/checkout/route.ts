import { z } from "zod";

import { isSameOrigin, json } from "@/lib/auth/request";
import { getActiveSession } from "@/lib/auth/session";
import { CURRENCIES } from "@/lib/currency";
import { createCheckout } from "@/lib/payments/service";
import { serviceResponse } from "@/lib/recetarios/route-helpers";

const body = z.object({ currency: z.enum(CURRENCIES) });

/** Inicia el pago de un recetario: crea el pago pendiente y devuelve la URL de Stripe Checkout. */
export async function POST(request: Request, ctx: RouteContext<"/api/recetarios/[slug]/checkout">) {
  if (!isSameOrigin(request)) return json({ error: "forbidden" }, { status: 403 });
  const session = await getActiveSession();
  if (!session) return json({ error: "unauthorized", message: "Entra en tu cuenta para comprar." }, { status: 401 });
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid", message: "Divisa no válida." }, { status: 400 });
  const { slug } = await ctx.params;
  return serviceResponse(await createCheckout(session.user, slug, parsed.data.currency, new URL(request.url).origin));
}
