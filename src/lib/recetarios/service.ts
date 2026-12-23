import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { storage } from "@/lib/storage";

import { assetKeys, assetPrefix, dropPrefixIfUnused, purgeRecetarioFiles } from "./assets";
import { publishProblems } from "./rules";
import { slugify, type Content, type VersionAssets } from "./schema";

export type ServiceResult<T = object> = ({ ok: true } & T) | { ok: false; status: number; message: string };
const fail = (status: number, message: string) => ({ ok: false as const, status, message });

/** Un procesado que lleva más de esto «en curso» se da por muerto (la función tiene `maxDuration` de 300 s). */
export const PROCESSING_STALE_MS = 6 * 60_000;

const contentData = (c: Content): Prisma.RecetarioVersionUpdateManyMutationInput => ({
  title: c.title,
  blurb: c.blurb,
  summary: c.summary,
  premium: c.premium,
  usd: c.usd,
  oldUsd: c.oldUsd,
  highlights: c.highlights,
  inside: c.inside,
  includes: c.includes,
  reviewed: c.reviewed,
});

/** Auditoría: quién hizo qué sobre un recetario. Solo se añade (tabla `recetario_actions`). */
const logAction = (tx: Prisma.TransactionClient, adminId: string, recetarioId: string, action: string, detail: Prisma.InputJsonObject = {}) =>
  tx.recetarioAction.create({ data: { adminId, recetarioId, action, detail } });

/**
 * Bloquea (en este orden, siempre el mismo, para no provocar interbloqueos) las versiones y luego la fila del recetario.
 * Devuelve `null` si el recetario no existe. Con esto, publicar, archivar y borrar se serializan entre sí.
 */
async function lockRecetario(tx: Prisma.TransactionClient, recetarioId: string) {
  await tx.$queryRaw`SELECT id FROM recetario_versions WHERE recetario_id = ${recetarioId}::uuid FOR UPDATE`;
  const rows = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM recetarios WHERE id = ${recetarioId}::uuid FOR UPDATE`;
  if (!rows.length) return null;
  return tx.recetario.findUniqueOrThrow({ where: { id: recetarioId }, include: { versions: true } });
}

/** Crea el recetario con su primer borrador (v1). El slug sale del título y no cambia nunca (es la URL pública). */
export async function createRecetario(title: string, adminId: string): Promise<ServiceResult<{ id: string; slug: string }>> {
  const base = slugify(title);
  if (!base) return fail(400, "El título necesita letras o números.");
  for (let n = 1; n <= 20; n++) {
    const slug = n === 1 ? base : `${base.slice(0, 76)}-${n}`;
    try {
      const created = await db.recetario.create({
        data: { slug, createdBy: adminId, versions: { create: { version: 1, title: title.trim() } } },
        select: { id: true },
      });
      return { ok: true, id: created.id, slug };
    } catch (e) {
      if ((e as { code?: string }).code !== "P2002") throw e; // otro error distinto de slug repetido
    }
  }
  return fail(409, "No se ha podido generar una dirección única para ese título.");
}

/** Borrador actual de un recetario (o null si no hay: p. ej. recién publicado, antes de crear la versión nueva). */
export const getDraft = (recetarioId: string) => db.recetarioVersion.findFirst({ where: { recetarioId, state: "draft" } });

export async function updateDraft(recetarioId: string, content: Content): Promise<ServiceResult> {
  const draft = await getDraft(recetarioId);
  if (!draft) return fail(409, "No hay borrador: crea una versión nueva para editar.");
  // Condicional: si alguien lo publicó entre la lectura y la escritura, no se toca (una versión publicada es inmutable).
  const saved = await db.recetarioVersion.updateMany({ where: { id: draft.id, state: "draft" }, data: contentData(content) });
  return saved.count === 1 ? { ok: true } : fail(409, "Este borrador ya se ha publicado: crea una versión nueva para editar.");
}

/**
 * Publica el borrador: la versión anterior publicada pasa a "sustituida" y el recetario queda publicado. Desde ese
 * momento el contenido es inmutable (lo impone un trigger en la BD). Todo dentro de una transacción con el borrador
 * bloqueado: dos publicaciones a la vez no pueden pisarse, y una edición o un procesado en curso espera o se rechaza.
 */
export async function publishDraft(recetarioId: string, adminId: string): Promise<ServiceResult<{ version: number }>> {
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM recetario_versions WHERE recetario_id = ${recetarioId}::uuid AND state = 'draft' FOR UPDATE`;
    const draft = await tx.recetarioVersion.findFirst({ where: { recetarioId, state: "draft" } });
    if (!draft) return fail(409, "No hay borrador que publicar.");
    const problems = publishProblems({ ...draft, hasPdf: !!draft.pdfKey, ready: draft.processing === "ready" && !!draft.assets });
    if (problems.length) return fail(422, problems.join(" "));
    const now = new Date();
    await tx.recetarioVersion.updateMany({ where: { recetarioId, state: "published" }, data: { state: "superseded" } });
    await tx.recetarioVersion.update({ where: { id: draft.id }, data: { state: "published", publishedAt: now } });
    await tx.recetario.update({ where: { id: recetarioId }, data: { status: "published", updatedAt: now } });
    await logAction(tx, adminId, recetarioId, "publish", { version: draft.version });
    return { ok: true as const, version: draft.version };
  });
}

/** Abre un borrador nuevo copiando la versión publicada (PDF e imágenes incluidos; se pueden reemplazar). */
export async function startNewVersion(recetarioId: string): Promise<ServiceResult> {
  const published = await db.recetarioVersion.findFirst({ where: { recetarioId, state: "published" } });
  if (!published) return fail(409, "Solo se puede crear una versión nueva a partir de una publicada.");
  if (await getDraft(recetarioId)) return fail(409, "Ya hay un borrador abierto.");
  const last = await db.recetarioVersion.aggregate({ where: { recetarioId }, _max: { version: true } });
  try {
    await db.recetarioVersion.create({
    data: {
      recetarioId,
      version: (last._max.version ?? 0) + 1,
      title: published.title, blurb: published.blurb, summary: published.summary, premium: published.premium,
      usd: published.usd, oldUsd: published.oldUsd,
      highlights: published.highlights as Prisma.InputJsonValue, inside: published.inside as Prisma.InputJsonValue,
      includes: published.includes as Prisma.InputJsonValue, reviewed: published.reviewed as Prisma.InputJsonValue,
      pdfKey: published.pdfKey, pdfBytes: published.pdfBytes, pageCount: published.pageCount, samplePages: published.samplePages,
      processing: published.processing, assets: (published.assets ?? undefined) as Prisma.InputJsonValue | undefined,
    },
    });
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") return fail(409, "Ya hay un borrador abierto."); // otro admin lo abrió a la vez
    throw e;
  }
  return { ok: true };
}

/**
 * Descarta el borrador de un recetario ya publicado: la versión publicada sigue como está. Se borran solo los archivos
 * que eran del borrador (PDF e imágenes propios); lo que comparte con otra versión se conserva.
 */
export async function discardDraft(recetarioId: string): Promise<ServiceResult> {
  const draft = await getDraft(recetarioId);
  if (!draft) return fail(409, "No hay borrador que descartar.");
  if (!(await db.recetarioVersion.count({ where: { recetarioId, state: { in: ["published", "superseded"] } } }))) return fail(409, "Un recetario sin publicar se borra entero, no se descarta su borrador.");

  // Solo si sigue siendo borrador: si se publicó a la vez, el trigger y la condición impiden borrarlo.
  const removed = await db.recetarioVersion.deleteMany({ where: { id: draft.id, state: "draft" } });
  if (removed.count !== 1) return fail(409, "Este borrador ya se ha publicado.");

  if (draft.pdfKey && !(await db.recetarioVersion.count({ where: { pdfKey: draft.pdfKey } }))) await storage().deletePrivate(draft.pdfKey).catch((e) => console.error("PDF no borrado:", e));
  for (const prefix of new Set(assetKeys(draft.assets as VersionAssets | null).map(assetPrefix))) await dropPrefixIfUnused(recetarioId, draft.id, prefix);
  return { ok: true };
}

/** Archivar saca el recetario del catálogo sin borrar nada (quien ya lo compró conserva el acceso). */
export async function setArchived(recetarioId: string, archived: boolean, adminId: string): Promise<ServiceResult> {
  return db.$transaction(async (tx) => {
    const r = await lockRecetario(tx, recetarioId);
    if (!r) return fail(404, "Ese recetario no existe.");
    const published = r.versions.some((v) => v.state === "published");
    if (!archived && !published) return fail(409, "Este recetario nunca se ha publicado.");
    if (archived && !published) return fail(409, "Solo se archivan recetarios publicados.");
    await tx.recetario.update({ where: { id: recetarioId }, data: { status: archived ? "archived" : "published", featuredRank: archived ? null : undefined } });
    await logAction(tx, adminId, recetarioId, archived ? "archive" : "unarchive");
    return { ok: true as const };
  });
}

export async function setFeaturedRank(recetarioId: string, rank: number | null): Promise<ServiceResult> {
  const r = await db.recetario.findUnique({ where: { id: recetarioId }, select: { status: true } });
  if (!r) return fail(404, "Ese recetario no existe.");
  if (rank !== null && r.status !== "published") return fail(409, "Solo se destacan recetarios publicados.");
  await db.recetario.update({ where: { id: recetarioId }, data: { featuredRank: rank } });
  return { ok: true };
}

/** Borra un recetario que nunca se publicó (borrador), con su PDF y sus imágenes. La BD primero, los archivos después. */
export async function deleteNeverPublished(recetarioId: string, adminId: string): Promise<ServiceResult> {
  const versions = await db.$transaction(async (tx) => {
    const r = await lockRecetario(tx, recetarioId);
    if (!r) return null;
    if (r.versions.some((v) => v.state !== "draft")) return "published" as const;
    await tx.recetario.delete({ where: { id: recetarioId } });
    await logAction(tx, adminId, recetarioId, "delete_draft", { slug: r.slug });
    return r.versions;
  });
  if (!versions) return fail(404, "Ese recetario no existe.");
  if (versions === "published") return fail(409, "Un recetario publicado no se borra: archívalo.");
  await purgeRecetarioFiles(recetarioId, versions);
  return { ok: true };
}

/**
 * Borrado DEFINITIVO de un recetario archivado: versiones, PDF privado e imágenes. Exige que esté archivado, que no
 * tenga ventas ni desbloqueos y que se confirme escribiendo su título. No se puede deshacer; queda anotado quién lo hizo.
 */
export async function deleteArchived(recetarioId: string, confirmTitle: string, adminId: string): Promise<ServiceResult> {
  const result = await db.$transaction(async (tx) => {
    const r = await lockRecetario(tx, recetarioId);
    if (!r) return fail(404, "Ese recetario no existe.");
    if (r.status !== "archived") return fail(409, "Solo se borra definitivamente un recetario archivado.");
    const current = r.versions.find((v) => v.state === "published") ?? r.versions[0];
    if (confirmTitle.trim() !== current?.title) return fail(400, "El título escrito no coincide.");
    // Con usuarios con acceso (compra o desbloqueo) no se borra: perderían lo que han pagado. (La FK es RESTRICT: red de seguridad.)
    if (await tx.recetarioAccess.count({ where: { recetarioId } })) return fail(409, "Hay usuarios con acceso a este recetario: no se puede borrar definitivamente.");

    // El trigger de inmutabilidad solo deja borrar versiones publicadas dentro de esta transacción (migración 0014).
    await tx.$executeRaw`SELECT set_config('ydp.allow_hard_delete', 'on', true)`;
    await tx.recetario.delete({ where: { id: recetarioId } });
    await logAction(tx, adminId, recetarioId, "hard_delete", { slug: r.slug, title: current?.title ?? "" });
    return { ok: true as const, versions: r.versions };
  });
  if (!result.ok) return result;
  await purgeRecetarioFiles(recetarioId, result.versions);
  return { ok: true };
}

/**
 * Anota el PDF subido en el borrador y deja el procesado pendiente. Devuelve la clave del PDF anterior (si era propio
 * del borrador). Se rechaza si la clave no es de ESTE borrador o si hay un procesado vivo en curso (dos a la vez se pisarían).
 */
export async function attachPdf(recetarioId: string, key: string): Promise<ServiceResult<{ versionId: string; replaced: string | null }>> {
  const draft = await getDraft(recetarioId);
  if (!draft) return fail(409, "No hay borrador: crea una versión nueva para cambiar el PDF.");
  if (!key.startsWith(`pdf/${recetarioId}/v${draft.version}-`)) return fail(400, "Ese PDF no corresponde a este borrador.");
  const assets = draft.assets as VersionAssets | null;
  const live = new Date(Date.now() - PROCESSING_STALE_MS);
  const updated = await db.recetarioVersion.updateMany({
    where: { id: draft.id, state: "draft", NOT: { AND: [{ processing: "processing" }, { processingStartedAt: { gt: live } }] } },
    data: { pdfKey: key, pdfBytes: null, pageCount: null, processing: "pending", processingError: null, processingStartedAt: null, assets: assets?.hero ? ({ cover: null, pages: [], hero: assets.hero } satisfies VersionAssets) : undefined },
  });
  if (updated.count !== 1) return fail(409, "Este borrador se está procesando (o ya se publicó). Espera a que termine e inténtalo de nuevo.");
  // El PDF de una versión anterior lo sigue usando esa versión: solo se borra el que era de este borrador.
  const inherited = draft.pdfKey ? await db.recetarioVersion.count({ where: { pdfKey: draft.pdfKey, id: { not: draft.id } } }) : 0;
  return { ok: true, versionId: draft.id, replaced: draft.pdfKey && inherited === 0 ? draft.pdfKey : null };
}

export const pdfKeyFor = (recetarioId: string, versionNumber: number) => `pdf/${recetarioId}/v${versionNumber}-${crypto.randomUUID()}.pdf`;
