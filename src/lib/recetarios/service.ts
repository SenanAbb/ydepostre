import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { storage } from "@/lib/storage";

import { prefixUsedElsewhere } from "./process";
import { publishProblems, slugify, type Content, type VersionAssets } from "./schema";

export type ServiceResult<T = object> = ({ ok: true } & T) | { ok: false; status: number; message: string };
const fail = (status: number, message: string) => ({ ok: false as const, status, message });

const contentData = (c: Content): Prisma.RecetarioVersionUpdateInput => ({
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
  await db.recetarioVersion.update({ where: { id: draft.id }, data: contentData(content) });
  return { ok: true };
}

/**
 * Publica el borrador: la versión anterior publicada pasa a "sustituida" y el recetario queda publicado. Desde ese
 * momento el contenido es inmutable (lo impone un trigger en la BD).
 */
export async function publishDraft(recetarioId: string): Promise<ServiceResult<{ version: number }>> {
  return db.$transaction(async (tx) => {
    const draft = await tx.recetarioVersion.findFirst({ where: { recetarioId, state: "draft" } });
    if (!draft) return fail(409, "No hay borrador que publicar.");
    const problems = publishProblems(draft);
    if (problems.length) return fail(422, problems.join(" "));
    const now = new Date();
    await tx.recetarioVersion.updateMany({ where: { recetarioId, state: "published" }, data: { state: "superseded" } });
    await tx.recetarioVersion.update({ where: { id: draft.id }, data: { state: "published", publishedAt: now } });
    await tx.recetario.update({ where: { id: recetarioId }, data: { status: "published", updatedAt: now } });
    return { ok: true as const, version: draft.version };
  });
}

/** Abre un borrador nuevo copiando la versión publicada (PDF e imágenes incluidos; se pueden reemplazar). */
export async function startNewVersion(recetarioId: string): Promise<ServiceResult> {
  const published = await db.recetarioVersion.findFirst({ where: { recetarioId, state: "published" } });
  if (!published) return fail(409, "Solo se puede crear una versión nueva a partir de una publicada.");
  if (await getDraft(recetarioId)) return fail(409, "Ya hay un borrador abierto.");
  const last = await db.recetarioVersion.aggregate({ where: { recetarioId }, _max: { version: true } });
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

  await db.recetarioVersion.delete({ where: { id: draft.id } });

  const store = storage();
  if (draft.pdfKey && !(await db.recetarioVersion.count({ where: { pdfKey: draft.pdfKey } }))) await store.deletePrivate(draft.pdfKey).catch((e) => console.error("PDF no borrado:", e));
  const assets = draft.assets as VersionAssets | null;
  const keys = [assets?.cover, assets?.hero, assets?.heroAuto, ...(assets?.pages ?? [])].flatMap((a) => (a ? [a.key] : []));
  for (const prefix of new Set(keys.map((k) => k.split("/").slice(0, 3).join("/")))) {
    if (!(await prefixUsedElsewhere(recetarioId, draft.id, prefix))) await store.deletePublicPrefix(prefix).catch((e) => console.error("Imágenes no borradas:", e));
  }
  return { ok: true };
}

/** Archivar saca el recetario del catálogo sin borrar nada (quien ya lo compró conserva el acceso). */
export async function setArchived(recetarioId: string, archived: boolean): Promise<ServiceResult> {
  const published = await db.recetarioVersion.findFirst({ where: { recetarioId, state: "published" }, select: { id: true } });
  if (!archived && !published) return fail(409, "Este recetario nunca se ha publicado.");
  if (archived && !published) return fail(409, "Solo se archivan recetarios publicados.");
  await db.recetario.update({ where: { id: recetarioId }, data: { status: archived ? "archived" : "published", featuredRank: archived ? null : undefined } });
  return { ok: true };
}

export async function setFeaturedRank(recetarioId: string, rank: number | null): Promise<ServiceResult> {
  const r = await db.recetario.findUnique({ where: { id: recetarioId }, select: { status: true } });
  if (!r) return fail(404, "Ese recetario no existe.");
  if (rank !== null && r.status !== "published") return fail(409, "Solo se destacan recetarios publicados.");
  await db.recetario.update({ where: { id: recetarioId }, data: { featuredRank: rank } });
  return { ok: true };
}

/** Borra un recetario que nunca se publicó (borrador), con su PDF y sus imágenes. */
export async function deleteNeverPublished(recetarioId: string): Promise<ServiceResult> {
  const r = await db.recetario.findUnique({ where: { id: recetarioId }, include: { versions: true } });
  if (!r) return fail(404, "Ese recetario no existe.");
  if (r.versions.some((v) => v.state !== "draft")) return fail(409, "Un recetario publicado no se borra: archívalo.");
  const store = storage();
  for (const v of r.versions) if (v.pdfKey) await store.deletePrivate(v.pdfKey).catch((e) => console.error("PDF no borrado:", e));
  await store.deletePublicPrefix(`recetarios/${recetarioId}`).catch((e) => console.error("Imágenes no borradas:", e));
  await db.recetario.delete({ where: { id: recetarioId } });
  return { ok: true };
}

/**
 * Borrado DEFINITIVO de un recetario archivado: versiones, PDF privado e imágenes. Exige que esté archivado, que no
 * tenga ventas ni desbloqueos y que se confirme escribiendo su título. No se puede deshacer.
 */
export async function deleteArchived(recetarioId: string, confirmTitle: string): Promise<ServiceResult> {
  const r = await db.recetario.findUnique({ where: { id: recetarioId }, include: { versions: true } });
  if (!r) return fail(404, "Ese recetario no existe.");
  if (r.status !== "archived") return fail(409, "Solo se borra definitivamente un recetario archivado.");
  const current = r.versions.find((v) => v.state === "published") ?? r.versions[0];
  if (confirmTitle.trim() !== current?.title) return fail(400, "El título escrito no coincide.");
  // Aún no existen compras ni desbloqueos: cuando existan, comprobar aquí que no haya ninguno antes de seguir.

  // El trigger de inmutabilidad solo deja borrar versiones publicadas dentro de esta transacción (migración 0014).
  await db.$transaction([db.$executeRaw`SELECT set_config('ydp.allow_hard_delete', 'on', true)`, db.recetario.delete({ where: { id: recetarioId } })]);

  const store = storage();
  for (const v of r.versions) if (v.pdfKey) await store.deletePrivate(v.pdfKey).catch((e) => console.error("PDF no borrado:", e));
  await store.deletePublicPrefix(`recetarios/${recetarioId}`).catch((e) => console.error("Imágenes no borradas:", e));
  return { ok: true };
}

/** Anota el PDF subido en el borrador y deja el procesado pendiente. Devuelve la clave del PDF anterior (si era propio del borrador). */
export async function attachPdf(recetarioId: string, key: string): Promise<ServiceResult<{ versionId: string; replaced: string | null }>> {
  const draft = await getDraft(recetarioId);
  if (!draft) return fail(409, "No hay borrador: crea una versión nueva para cambiar el PDF.");
  const assets = draft.assets as VersionAssets | null;
  await db.recetarioVersion.update({
    where: { id: draft.id },
    data: { pdfKey: key, pdfBytes: null, pageCount: null, processing: "pending", processingError: null, assets: assets?.hero ? ({ cover: null, pages: [], hero: assets.hero } satisfies VersionAssets) : undefined },
  });
  // El PDF de una versión anterior lo sigue usando esa versión: solo se borra el que era de este borrador.
  const inherited = draft.pdfKey ? await db.recetarioVersion.count({ where: { pdfKey: draft.pdfKey, id: { not: draft.id } } }) : 0;
  return { ok: true, versionId: draft.id, replaced: draft.pdfKey && inherited === 0 ? draft.pdfKey : null };
}

export const pdfKeyFor = (recetarioId: string, versionNumber: number) => `pdf/${recetarioId}/v${versionNumber}-${crypto.randomUUID()}.pdf`;
