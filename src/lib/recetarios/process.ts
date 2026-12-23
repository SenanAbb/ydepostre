import "server-only";

import { randomBytes } from "node:crypto";

import * as mupdf from "mupdf";
import sharp, { type Sharp } from "sharp";

import { db } from "@/lib/db";
import { storage } from "@/lib/storage";

import type { PageAsset, VersionAssets } from "./schema";

const CLEAR_W = 720;
const LOCKED_W = 96;
const COVER_W = 640;
const MAX_PAGES = 200;
const HERO_W = 1200;
/** Una imagen incrustada solo cuenta como ilustración si es grande (descarta logos, iconos y filetes). */
const MIN_HERO_SIDE = 250;
/** Cuántas páginas, desde la primera de recetas, se miran en busca de la ilustración. */
const HERO_SCAN_PAGES = 4;

const webp = (input: Buffer | Sharp, quality: number) => (Buffer.isBuffer(input) ? sharp(input) : input).webp({ quality, effort: 5 }).toBuffer();

/** Miniatura diminuta en base64 para el efecto de carga (no es el contenido, solo un borrón de color). */
async function blurDataUrl(png: Buffer): Promise<string> {
  const tiny = await sharp(png).resize(12).webp({ quality: 40 }).toBuffer();
  return `data:image/webp;base64,${tiny.toString("base64")}`;
}

/** Renderiza una página del PDF a PNG con el ancho dado. */
function renderPage(doc: mupdf.Document, index: number, width: number): Buffer {
  const page = doc.loadPage(index);
  try {
    const [x0, , x1] = page.getBounds();
    const scale = width / (x1 - x0);
    const pixmap = page.toPixmap(mupdf.Matrix.scale(scale, scale), mupdf.ColorSpace.DeviceRGB, false, true);
    try {
      return Buffer.from(pixmap.asPNG());
    } finally {
      pixmap.destroy();
    }
  } finally {
    page.destroy();
  }
}

/**
 * Busca la ilustración del postre dentro del PDF: la PRIMERA imagen grande (en orden de lectura) de la primera página
 * de recetas que tenga alguna; las páginas de muestra —portada y carta— se saltan. «La más grande» fallaba: en los PDF
 * la ilustración del postre abre la página y las infografías de pasos con texto, que van después, suelen ser mayores.
 * Devuelve un PNG, o null si no hay ninguna.
 */
function findIllustration(doc: mupdf.Document, firstPage: number, total: number): Buffer | null {
  for (let i = firstPage; i < Math.min(total, firstPage + HERO_SCAN_PAGES); i++) {
    const page = doc.loadPage(i);
    let first: Buffer | null = null;
    try {
      const text = page.toStructuredText("preserve-images");
      try {
        text.walk({
          onImageBlock(_bbox, _transform, image) {
            const w = image.getWidth();
            const h = image.getHeight();
            if (first || Math.min(w, h) < MIN_HERO_SIDE) return;
            const pixmap = image.toPixmap();
            try {
              first = Buffer.from(pixmap.asPNG());
            } finally {
              pixmap.destroy();
            }
          },
        });
      } finally {
        text.destroy();
      }
    } catch {
      // Una página con una imagen que no se puede leer no impide procesar el resto.
    } finally {
      page.destroy();
    }
    if (first) return first;
  }
  return null;
}

/** ¿Usa otra versión de este recetario las imágenes de esa carpeta? (un borrador nuevo hereda las de la publicada) */
export async function prefixUsedElsewhere(recetarioId: string, versionId: string, prefix: string): Promise<boolean> {
  const others = await db.recetarioVersion.findMany({ where: { recetarioId, id: { not: versionId } }, select: { assets: true } });
  return others.some((o) => JSON.stringify(o.assets ?? "").includes(`"${prefix}/`));
}

async function fail(id: string, message: string): Promise<void> {
  await db.recetarioVersion.update({ where: { id }, data: { processing: "failed", processingError: message } });
}

/**
 * Procesa el PDF de un BORRADOR: portada, páginas de muestra (nítidas) y miniaturas diminutas ya DESENFOCADAS del
 * resto. El desenfoque se aplica aquí, al generar, y nunca con CSS: si no, el contenido de pago se vería con el inspector.
 * Las imágenes van a la zona pública; el PDF original no sale nunca de la zona privada. Cada pasada escribe en su
 * propia carpeta (la clave lleva un id) y borra la anterior, así las URLs nunca cambian de contenido.
 */
export async function processVersion(versionId: string): Promise<{ ok: true } | { ok: false; message: string }> {
  const version = await db.recetarioVersion.findUnique({ where: { id: versionId } });
  if (!version || version.state !== "draft" || !version.pdfKey) return { ok: false, message: "No hay un PDF que procesar." };
  const claimed = await db.recetarioVersion.updateMany({ where: { id: versionId, processing: { not: "processing" } }, data: { processing: "processing", processingError: null } });
  if (claimed.count !== 1) return { ok: false, message: "Ya se está procesando." };

  const store = storage();
  const previous = version.assets as VersionAssets | null;
  const runPrefix = `recetarios/${version.recetarioId}/v${version.version}-${randomBytes(4).toString("hex")}`;
  try {
    const pdf = await store.getPrivate(version.pdfKey);
    if (pdf.subarray(0, 5).toString("latin1") !== "%PDF-") {
      await store.deletePrivate(version.pdfKey);
      await db.recetarioVersion.update({ where: { id: versionId }, data: { pdfKey: null, pdfBytes: null, pageCount: null } });
      await fail(versionId, "El archivo no es un PDF válido.");
      return { ok: false, message: "El archivo no es un PDF válido." };
    }

    const doc = mupdf.Document.openDocument(pdf, "application/pdf");
    const total = doc.countPages();
    if (total < 1 || total > MAX_PAGES) {
      await fail(versionId, `El PDF debe tener entre 1 y ${MAX_PAGES} páginas.`);
      return { ok: false, message: `El PDF debe tener entre 1 y ${MAX_PAGES} páginas.` };
    }

    const coverPng = renderPage(doc, 0, COVER_W);
    const coverMeta = await sharp(coverPng).metadata();
    await store.putPublic(`${runPrefix}/cover.webp`, await webp(coverPng, 80), "image/webp");

    const pages: PageAsset[] = [];
    for (let i = 0; i < total; i++) {
      const locked = i >= version.samplePages;
      const png = renderPage(doc, i, locked ? LOCKED_W : CLEAR_W);
      const image = locked ? await webp(sharp(png).blur(2.2), 55) : await webp(png, 78);
      const meta = await sharp(image).metadata();
      const key = `${runPrefix}/p${String(i + 1).padStart(2, "0")}.webp`;
      await store.putPublic(key, image, "image/webp");
      pages.push({ key, width: meta.width ?? 0, height: meta.height ?? 0, locked });
    }
    // La ilustración es un extra: si falla, el recetario se procesa igual y el sello usa la portada.
    let heroAuto: VersionAssets["heroAuto"] = null;
    try {
      const png = findIllustration(doc, Math.min(version.samplePages, total - 1), total);
      if (png) {
        const out = await webp(sharp(png).rotate().resize({ width: HERO_W, withoutEnlargement: true }), 82);
        const meta = await sharp(out).metadata();
        const key = `${runPrefix}/hero-auto.webp`;
        await store.putPublic(key, out, "image/webp");
        heroAuto = { key, width: meta.width ?? 0, height: meta.height ?? 0, blur: await blurDataUrl(out) };
      }
    } catch (e) {
      console.error("No se pudo extraer la ilustración del PDF:", e);
    }
    doc.destroy();

    const assets: VersionAssets = {
      cover: { key: `${runPrefix}/cover.webp`, width: coverMeta.width ?? COVER_W, height: coverMeta.height ?? 0, blur: await blurDataUrl(coverPng) },
      hero: previous?.hero ?? null,
      heroAuto,
      pages,
    };
    await db.recetarioVersion.update({ where: { id: versionId }, data: { processing: "ready", processingError: null, assets, pageCount: total, pdfBytes: BigInt(pdf.length) } });

    // La pasada anterior ya no se usa.
    const oldPrefix = previous?.cover?.key.split("/").slice(0, 3).join("/");
    if (oldPrefix && oldPrefix !== runPrefix && !(await prefixUsedElsewhere(version.recetarioId, versionId, oldPrefix))) await store.deletePublicPrefix(oldPrefix).catch((e) => console.error("No se pudo borrar el procesado anterior:", e));
    return { ok: true };
  } catch (e) {
    console.error("Error procesando el PDF del recetario:", e);
    await store.deletePublicPrefix(runPrefix).catch(() => {});
    await fail(versionId, "No se ha podido procesar el PDF. Comprueba que no esté dañado ni protegido con contraseña.");
    return { ok: false, message: "No se ha podido procesar el PDF." };
  }
}

/** Imagen principal opcional (el postre) para las tarjetas y la portada: se recomprime y se limita su tamaño. */
export async function storeHeroImage(recetarioId: string, versionId: string, input: Buffer): Promise<void> {
  const image = sharp(input, { limitInputPixels: 50_000_000 }).rotate().resize({ width: 1200, withoutEnlargement: true });
  const out = await webp(image, 82);
  const meta = await sharp(out).metadata();
  const small = await sharp(out).resize(12).webp({ quality: 40 }).toBuffer();
  const key = `recetarios/${recetarioId}/hero-${randomBytes(4).toString("hex")}/hero.webp`;
  await storage().putPublic(key, out, "image/webp");

  const version = await db.recetarioVersion.findUniqueOrThrow({ where: { id: versionId } });
  const assets = version.assets as VersionAssets | null;
  const previousKey = assets?.hero?.key;
  const hero = { key, width: meta.width ?? 0, height: meta.height ?? 0, blur: `data:image/webp;base64,${small.toString("base64")}` };
  // Si el PDF aún no está procesado, la imagen espera en `assets` sin portada; el procesado la conserva.
  await db.recetarioVersion.update({ where: { id: versionId }, data: { assets: { ...assets, cover: assets?.cover ?? null, pages: assets?.pages ?? [], hero } satisfies VersionAssets } });
  const previousPrefix = previousKey?.split("/").slice(0, 3).join("/");
  if (previousPrefix && !(await prefixUsedElsewhere(recetarioId, versionId, previousPrefix))) await storage().deletePublicPrefix(previousPrefix).catch(() => {});
}

/** Quita la foto subida a mano: el sello vuelve a la ilustración sacada del PDF (o a la portada si no había). */
export async function removeHeroImage(recetarioId: string, versionId: string): Promise<void> {
  const version = await db.recetarioVersion.findUniqueOrThrow({ where: { id: versionId } });
  const assets = version.assets as VersionAssets | null;
  const key = assets?.hero?.key;
  if (!assets || !key) return;
  await db.recetarioVersion.update({ where: { id: versionId }, data: { assets: { ...assets, hero: null } satisfies VersionAssets } });
  const prefix = key.split("/").slice(0, 3).join("/");
  if (!(await prefixUsedElsewhere(recetarioId, versionId, prefix))) await storage().deletePublicPrefix(prefix).catch(() => {});
}
