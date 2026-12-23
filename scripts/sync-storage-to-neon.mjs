// Copia la carpeta local `../storage` (PDF privados e imágenes ya procesadas) a los buckets de Neon con LAS MISMAS claves
// que guarda la BD (`recetario_versions.pdf_key` y `assets`), así los recetarios de desarrollo funcionan sin volver a subirlos.
//   node --env-file=.env.local scripts/sync-storage-to-neon.mjs [--dry]
// Solo sube lo que falta (compara por tamaño); nunca borra nada del bucket.
import { HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

const ROOT = process.env.STORAGE_DIR ?? path.resolve(process.cwd(), "..", "storage");
const BUCKETS = { private: "recetarios-private", public: "recetarios-public" };
const TYPES = { ".pdf": "application/pdf", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg" };
const dry = process.argv.includes("--dry");
if (!process.env.AWS_ENDPOINT_URL_S3) throw new Error("Faltan las variables AWS_* de Neon (carga .env.local con --env-file).");
const s3 = new S3Client({ forcePathStyle: true });

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

let uploaded = 0;
let skipped = 0;
for (const [zone, bucket] of Object.entries(BUCKETS)) {
  const base = path.join(ROOT, zone);
  for await (const file of walk(base)) {
    const key = path.relative(base, file).split(path.sep).join("/");
    const size = (await stat(file)).size;
    const head = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key })).catch(() => null);
    if (head?.ContentLength === size) {
      skipped++;
      continue;
    }
    console.log(`${dry ? "[dry] " : ""}${bucket}/${key} (${(size / 1024).toFixed(0)} KB)`);
    if (!dry) {
      await s3.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: key,
          Body: await readFile(file),
          ContentType: TYPES[path.extname(file)] ?? "application/octet-stream",
          ...(zone === "public" ? { CacheControl: "public, max-age=31536000, immutable" } : {}),
        }),
      );
    }
    uploaded++;
  }
}
console.log(`${dry ? "Subiría" : "Subidos"}: ${uploaded}. Ya estaban: ${skipped}.`);
