import { json } from "@/lib/auth/request";
import { removeHeroImage, storeHeroImage } from "@/lib/recetarios/process";
import { adminRecetario } from "@/lib/recetarios/route-helpers";
import { getDraft } from "@/lib/recetarios/service";

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);

/** Sube la imagen principal del borrador (el postre): se recomprime a WEBP y se limita a 1200 px. */
export async function PUT(request: Request, ctx: RouteContext<"/api/admin/recetarios/[id]/hero">) {
  const guard = await adminRecetario(request, ctx.params, true);
  if ("error" in guard) return guard.error;
  if (!ALLOWED.has(request.headers.get("content-type")?.split(";")[0] ?? "")) return json({ error: "invalid_data", message: "La imagen debe ser JPG, PNG o WEBP." }, { status: 400 });
  const draft = await getDraft(guard.id);
  if (!draft) return json({ error: "rejected", message: "No hay borrador: crea una versión nueva." }, { status: 409 });

  const declared = Number(request.headers.get("content-length") ?? 0);
  if (!declared || declared > MAX_BYTES) return json({ error: "invalid_data", message: "La imagen debe pesar menos de 8 MB." }, { status: 400 });
  const body = Buffer.from(await request.arrayBuffer());
  if (body.length === 0 || body.length > MAX_BYTES) return json({ error: "invalid_data", message: "La imagen debe pesar menos de 8 MB." }, { status: 400 });
  try {
    if (!(await storeHeroImage(guard.id, draft.id, body))) return json({ error: "rejected", message: "Este borrador ya se ha publicado o descartado." }, { status: 409 });
  } catch {
    return json({ error: "invalid_data", message: "No se ha podido leer esa imagen." }, { status: 400 });
  }
  return json({ ok: true });
}

/** Quita la imagen principal del borrador: se usa la portada generada del PDF. */
export async function DELETE(request: Request, ctx: RouteContext<"/api/admin/recetarios/[id]/hero">) {
  const guard = await adminRecetario(request, ctx.params, true);
  if ("error" in guard) return guard.error;
  const draft = await getDraft(guard.id);
  if (!draft) return json({ error: "rejected", message: "No hay borrador: crea una versión nueva." }, { status: 409 });
  if (!(await removeHeroImage(guard.id, draft.id))) return json({ error: "rejected", message: "Este borrador ya se ha publicado o descartado." }, { status: 409 });
  return json({ ok: true });
}
