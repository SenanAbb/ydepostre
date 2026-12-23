import "server-only";

import { createWriteStream } from "node:fs";
import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import path from "node:path";

import { assertSafeKey, type Storage } from "./types";

/**
 * Driver para desarrollo: todo en una carpeta FUERA de `web/` (por defecto `../storage`), así los PDF nunca quedan
 * dentro de lo que se publica. La zona pública se sirve por `/media/...` (ver app/media). Mismo contrato que el driver de Neon.
 */
const storageRoot = () => process.env.STORAGE_DIR ?? path.resolve(process.cwd(), "..", "storage");

export function createFsStorage(root = storageRoot()): Storage {
  const file = (zone: "private" | "public", key: string) => {
    assertSafeKey(key);
    return path.join(/*turbopackIgnore: true*/ root, zone, ...key.split("/"));
  };
  const put = async (zone: "private" | "public", key: string, body: Buffer) => {
    const target = file(zone, key);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, body);
  };

  return {
    putPrivate: (key, body) => put("private", key, body),
    getPrivate: (key) => readFile(file("private", key)),
    deletePrivate: (key) => rm(file("private", key), { force: true }),
    privateSize: (key) => stat(file("private", key)).then((s) => s.size, () => null),
    presignPrivateUpload: async () => null,
    presignPrivateDownload: async () => {
      throw new Error("La descarga firmada solo existe con el driver de Neon; en local se sirve por la API.");
    },
    putPublic: (key, body) => put("public", key, body),
    deletePublicPrefix: (prefix) => rm(file("public", prefix), { recursive: true, force: true }),
    publicUrl: (key) => `/media/${key}`,
  };
}

/** Lee un archivo de la zona pública (solo para la ruta /media del driver local). */
export async function readPublicFile(key: string, root = storageRoot()): Promise<Buffer> {
  assertSafeKey(key);
  return readFile(path.join(/*turbopackIgnore: true*/ root, "public", ...key.split("/")));
}

/**
 * Guarda en la zona privada un cuerpo en streaming (subida del PDF en desarrollo), cortando en cuanto pasa de `maxBytes`
 * —no se fía del `content-length` que declara el cliente—. Si se pasa, borra lo escrito y devuelve false.
 */
export async function writePrivateStream(key: string, body: ReadableStream, maxBytes: number, root = storageRoot()): Promise<boolean> {
  assertSafeKey(key);
  const target = path.join(/*turbopackIgnore: true*/ root, "private", ...key.split("/"));
  await mkdir(path.dirname(target), { recursive: true });
  let seen = 0;
  const cap = new Transform({
    transform(chunk: Buffer, _enc, done) {
      seen += chunk.length;
      done(seen > maxBytes ? new Error("too_large") : null, chunk);
    },
  });
  try {
    await pipeline(Readable.fromWeb(body as import("node:stream/web").ReadableStream), cap, createWriteStream(target));
    return true;
  } catch (e) {
    await rm(target, { force: true });
    if ((e as Error).message === "too_large") return false;
    throw e;
  }
}
