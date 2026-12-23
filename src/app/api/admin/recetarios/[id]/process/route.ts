import { z } from "zod";

import { json } from "@/lib/auth/request";
import { processVersion } from "@/lib/recetarios/process";
import { adminRecetario, serviceResponse } from "@/lib/recetarios/route-helpers";
import { MAX_PDF_BYTES } from "@/lib/recetarios/schema";
import { attachPdf, getDraft } from "@/lib/recetarios/service";
import { storage } from "@/lib/storage";

/** El procesado (render de páginas) tarda: damos margen a la función. */
export const maxDuration = 300;

const Body = z.object({ key: z.string().max(200).optional() });

/**
 * Paso 3: asocia el PDF ya subido al borrador (si se envía `key`) y lo procesa: portada, páginas de muestra y
 * miniaturas desenfocadas. Sin `key`, vuelve a procesar el PDF actual del borrador.
 */
export async function POST(request: Request, ctx: RouteContext<"/api/admin/recetarios/[id]/process">) {
  const guard = await adminRecetario(request, ctx.params, true);
  if ("error" in guard) return guard.error;
  const parsed = Body.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return json({ error: "invalid_data", message: "Petición no válida." }, { status: 400 });

  let versionId: string;
  if (parsed.data.key) {
    const key = parsed.data.key;
    if (!new RegExp(`^pdf/${guard.id}/v\\d+-[0-9a-f-]{36}\\.pdf$`).test(key)) return json({ error: "invalid_data", message: "Clave no válida." }, { status: 400 });
    // El archivo tiene que existir de verdad en la zona privada y no pasar del límite (la URL firmada fija el tamaño, esto es la segunda barrera).
    const size = await storage().privateSize(key).catch(() => null);
    if (!size) return json({ error: "invalid_data", message: "No se ha encontrado el PDF subido. Inténtalo de nuevo." }, { status: 400 });
    if (size > MAX_PDF_BYTES) {
      await storage().deletePrivate(key).catch(() => {});
      return json({ error: "invalid_data", message: `El PDF debe pesar como máximo ${MAX_PDF_BYTES / 1024 / 1024} MB.` }, { status: 400 });
    }
    const attached = await attachPdf(guard.id, key);
    if (!attached.ok) return serviceResponse(attached);
    versionId = attached.versionId;
    if (attached.replaced) await storage().deletePrivate(attached.replaced).catch((e) => console.error("PDF anterior no borrado:", e));
  } else {
    const draft = await getDraft(guard.id);
    if (!draft?.pdfKey) return json({ error: "rejected", message: "Este borrador no tiene PDF." }, { status: 409 });
    versionId = draft.id;
  }

  const result = await processVersion(versionId);
  return result.ok ? json({ ok: true }) : json({ error: "processing_failed", message: result.message }, { status: 422 });
}
