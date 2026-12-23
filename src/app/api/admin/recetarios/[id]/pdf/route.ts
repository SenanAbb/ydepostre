import { z } from "zod";

import { json } from "@/lib/auth/request";
import { adminRecetario, serviceResponse } from "@/lib/recetarios/route-helpers";
import { MAX_PDF_BYTES } from "@/lib/recetarios/schema";
import { getDraft, pdfKeyFor } from "@/lib/recetarios/service";
import { isLocalStorage, storage } from "@/lib/storage";
import { writePrivateStream } from "@/lib/storage/fs-storage";

const Body = z.object({ size: z.number().int().positive().max(MAX_PDF_BYTES) });

/** Paso 1 de la subida del PDF: devuelve la clave y, con Neon, la URL firmada para subir directamente desde el navegador. */
export async function POST(request: Request, ctx: RouteContext<"/api/admin/recetarios/[id]/pdf">) {
  const guard = await adminRecetario(request, ctx.params, true);
  if ("error" in guard) return guard.error;
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid_data", message: `El PDF debe pesar como máximo ${MAX_PDF_BYTES / 1024 / 1024} MB.` }, { status: 400 });
  const draft = await getDraft(guard.id);
  if (!draft) return serviceResponse({ ok: false, status: 409, message: "No hay borrador: crea una versión nueva para cambiar el PDF." });

  const key = pdfKeyFor(guard.id, draft.version);
  const signed = await storage().presignPrivateUpload(key, "application/pdf", parsed.data.size);
  return json({ key, uploadUrl: signed ?? `/api/admin/recetarios/${guard.id}/pdf?key=${encodeURIComponent(key)}`, direct: signed === null });
}

/** Paso 2 (solo con almacenamiento local, solo en desarrollo): recibe el PDF en bruto y lo guarda en la zona privada. */
export async function PUT(request: Request, ctx: RouteContext<"/api/admin/recetarios/[id]/pdf">) {
  const guard = await adminRecetario(request, ctx.params, true);
  if ("error" in guard) return guard.error;
  if (!isLocalStorage() || process.env.NODE_ENV === "production") return json({ error: "not_found" }, { status: 404 });

  const key = new URL(request.url).searchParams.get("key") ?? "";
  if (!new RegExp(`^pdf/${guard.id}/v\\d+-[0-9a-f-]{36}\\.pdf$`).test(key)) return json({ error: "invalid_data", message: "Clave no válida." }, { status: 400 });
  if (!request.body) return json({ error: "invalid_data", message: "Archivo vacío." }, { status: 400 });

  const stored = await writePrivateStream(key, request.body, MAX_PDF_BYTES);
  return stored ? json({ ok: true }) : json({ error: "invalid_data", message: "El PDF es demasiado grande." }, { status: 400 });
}
