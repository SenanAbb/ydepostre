import { z } from "zod";

import { requireAdmin } from "@/lib/auth/guards";
import { isSameOrigin, json } from "@/lib/auth/request";
import { db } from "@/lib/db";
import { recetarioDto } from "@/lib/recetarios/dto";
import { serviceResponse } from "@/lib/recetarios/route-helpers";
import { createRecetario } from "@/lib/recetarios/service";

export const RECETARIOS_PAGE_SIZE = 10;

/**
 * Lista los recetarios con su borrador y su versión publicada. Solo admins. Sin `page` devuelve todos (selectores y cifras del panel);
 * con `page` va paginado y admite `status` (draft|published|archived) y `q` (título o dirección).
 */
export async function GET(request: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;
  const params = new URL(request.url).searchParams;
  const include = { versions: { where: { state: { in: ["draft" as const, "published" as const] } } } };
  if (!params.has("page")) {
    const rows = await db.recetario.findMany({ orderBy: [{ updatedAt: "desc" }], take: 200, include });
    return json({ recetarios: rows.map(recetarioDto) });
  }
  const page = Math.max(1, Math.trunc(Number(params.get("page"))) || 1);
  const statusParam = params.get("status");
  const status = (["draft", "published", "archived"] as const).find((v) => v === statusParam);
  const q = params.get("q")?.trim().slice(0, 80);
  const where = {
    ...(status ? { status } : {}),
    ...(q ? { OR: [{ slug: { contains: q, mode: "insensitive" as const } }, { versions: { some: { title: { contains: q, mode: "insensitive" as const } } } }] } : {}),
  };
  const [rows, total] = await Promise.all([
    db.recetario.findMany({ where, orderBy: [{ updatedAt: "desc" }], skip: (page - 1) * RECETARIOS_PAGE_SIZE, take: RECETARIOS_PAGE_SIZE, include }),
    db.recetario.count({ where }),
  ]);
  return json({ recetarios: rows.map(recetarioDto), total, pageSize: RECETARIOS_PAGE_SIZE });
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
