import { revalidateTag } from "next/cache";
import { z } from "zod";

import { json } from "@/lib/auth/request";
import { db } from "@/lib/db";
import { CATALOG_TAG } from "@/lib/recetarios/catalog";
import { recetarioDto } from "@/lib/recetarios/dto";
import { adminRecetario, notFound, serviceResponse } from "@/lib/recetarios/route-helpers";
import { ContentSchema } from "@/lib/recetarios/schema";
import { deleteArchived, deleteNeverPublished, discardDraft, publishDraft, setArchived, setFeaturedRank, startNewVersion, updateDraft } from "@/lib/recetarios/service";

const Body = z.union([
  z.object({ content: ContentSchema }),
  z.object({ featuredRank: z.number().int().min(1).max(99).nullable() }),
  z.object({ archived: z.boolean() }),
  z.object({ publish: z.literal(true) }),
  z.object({ newVersion: z.literal(true) }),
  z.object({ discardDraft: z.literal(true) }),
]);

export async function GET(request: Request, ctx: RouteContext<"/api/admin/recetarios/[id]">) {
  const guard = await adminRecetario(request, ctx.params, false);
  if ("error" in guard) return guard.error;
  const r = await db.recetario.findUnique({ where: { id: guard.id }, include: { versions: { where: { state: { in: ["draft", "published"] } } } } });
  return r ? json({ recetario: recetarioDto(r) }) : notFound();
}

/** Edita el borrador, destaca/archiva, publica o abre una versión nueva. Lo que cambia el catálogo invalida su caché. */
export async function PATCH(request: Request, ctx: RouteContext<"/api/admin/recetarios/[id]">) {
  const guard = await adminRecetario(request, ctx.params, true);
  if ("error" in guard) return guard.error;
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid_data", message: "Revisa los datos: hay campos fuera de los límites." }, { status: 400 });
  const body = parsed.data;

  const result =
    "content" in body ? await updateDraft(guard.id, body.content)
    : "featuredRank" in body ? await setFeaturedRank(guard.id, body.featuredRank)
    : "archived" in body ? await setArchived(guard.id, body.archived, guard.admin.id)
    : "publish" in body ? await publishDraft(guard.id, guard.admin.id)
    : "discardDraft" in body ? await discardDraft(guard.id)
    : await startNewVersion(guard.id);
  // Sin tiempo de gracia: tras publicar o archivar, la siguiente visita ya ve el catálogo nuevo.
  if (result.ok && !("content" in body) && !("newVersion" in body) && !("discardDraft" in body)) revalidateTag(CATALOG_TAG, { expire: 0 });
  return serviceResponse(result);
}

/** Borra un recetario: sin publicar, directamente; archivado, solo con el título escrito como confirmación. */
export async function DELETE(request: Request, ctx: RouteContext<"/api/admin/recetarios/[id]">) {
  const guard = await adminRecetario(request, ctx.params, true);
  if ("error" in guard) return guard.error;
  const body = (await request.json().catch(() => null)) as { confirmTitle?: unknown } | null;
  if (typeof body?.confirmTitle === "string") {
    const result = await deleteArchived(guard.id, body.confirmTitle, guard.admin.id);
    if (result.ok) revalidateTag(CATALOG_TAG, { expire: 0 });
    return serviceResponse(result);
  }
  return serviceResponse(await deleteNeverPublished(guard.id, guard.admin.id));
}
