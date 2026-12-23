import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { createWriteStream } from "node:fs";
import { mkdir } from "node:fs/promises";
import path from "node:path";

import { z } from "zod";

import { json } from "@/lib/auth/request";
import { adminRecetario, serviceResponse } from "@/lib/recetarios/route-helpers";
import { MAX_PDF_BYTES } from "@/lib/recetarios/schema";
import { getDraft, pdfKeyFor } from "@/lib/recetarios/service";
import { isLocalStorage, storage } from "@/lib/storage";

const Body = z.object({ size: z.number().int().positive().max(MAX_PDF_BYTES) });

/** Paso 1 de la subida del PDF: devuelve la clave y, con R2, la URL firmada para subir directamente desde el navegador. */
export async function POST(request: Request, ctx: RouteContext<"/api/admin/recetarios/[id]/pdf">) {
  const guard = await adminRecetario(request, ctx.params, true);
  if ("error" in guard) return guard.error;
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid_data", message: `El PDF debe pesar como máximo ${MAX_PDF_BYTES / 1024 / 1024} MB.` }, { status: 400 });
  const draft = await getDraft(guard.id);
  if (!draft) return serviceResponse({ ok: false, status: 409, message: "No hay borrador: crea una versión nueva para cambiar el PDF." });

  const key = pdfKeyFor(guard.id, draft.version);
  const signed = await storage().presignPrivateUpload(key, "application/pdf");
  return json({ key, uploadUrl: signed ?? `/api/admin/recetarios/${guard.id}/pdf?key=${encodeURIComponent(key)}`, direct: signed === null });
}

/** Paso 2 (solo con almacenamiento local): recibe el PDF en bruto y lo guarda en la zona privada. */
export async function PUT(request: Request, ctx: RouteContext<"/api/admin/recetarios/[id]/pdf">) {
  const guard = await adminRecetario(request, ctx.params, true);
  if ("error" in guard) return guard.error;
  if (!isLocalStorage()) return json({ error: "not_found" }, { status: 404 });

  const key = new URL(request.url).searchParams.get("key") ?? "";
  if (!new RegExp(`^pdf/${guard.id}/v\\d+-[0-9a-f-]{36}\\.pdf$`).test(key)) return json({ error: "invalid_data", message: "Clave no válida." }, { status: 400 });
  const length = Number(request.headers.get("content-length") ?? 0);
  if (!request.body || !length || length > MAX_PDF_BYTES) return json({ error: "invalid_data", message: "Archivo vacío o demasiado grande." }, { status: 400 });

  const root = process.env.STORAGE_DIR ?? path.resolve(process.cwd(), "..", "storage");
  const target = path.join(root, "private", ...key.split("/"));
  await mkdir(path.dirname(target), { recursive: true });
  await pipeline(Readable.fromWeb(request.body as import("node:stream/web").ReadableStream), createWriteStream(target));
  return json({ ok: true });
}
