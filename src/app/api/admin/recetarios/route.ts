import { z } from "zod";

import { requireAdmin } from "@/lib/auth/guards";
import { isSameOrigin, json } from "@/lib/auth/request";
import { db } from "@/lib/db";
import { recetarioDto } from "@/lib/recetarios/dto";
import { serviceResponse } from "@/lib/recetarios/route-helpers";
import { createRecetario } from "@/lib/recetarios/service";

/** Lista los recetarios con su borrador y su versión publicada. Solo admins. */
export async function GET() {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;
  const rows = await db.recetario.findMany({
    orderBy: [{ updatedAt: "desc" }],
    take: 200,
    include: { versions: { where: { state: { in: ["draft", "published"] } } } },
  });
  return json({ recetarios: rows.map(recetarioDto) });
}

const Body = z.object({ title: z.string().trim().min(1).max(120) });

/** Crea un recetario nuevo (con su primer borrador). */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ error: "forbidden" }, { status: 403 });
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid_data", message: "Escribe un título (máximo 120 caracteres)." }, { status: 400 });
  return serviceResponse(await createRecetario(parsed.data.title, auth.admin.id));
}
