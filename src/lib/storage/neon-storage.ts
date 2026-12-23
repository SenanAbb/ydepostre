import "server-only";

import { DeleteObjectCommand, DeleteObjectsCommand, GetObjectCommand, HeadObjectCommand, ListObjectsV2Command, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { assertSafeKey, type Storage } from "./types";

/** Buckets declarados en `neon.ts`: uno PRIVADO (PDF) y otro `public_read` (imágenes procesadas). */
export const PRIVATE_BUCKET = "recetarios-private";
export const PUBLIC_BUCKET = "recetarios-public";

/** Base pública de las imágenes: el endpoint S3 de la rama + el bucket (path-style). */
export const publicBase = () => `${process.env.AWS_ENDPOINT_URL_S3?.replace(/\/$/, "")}/${PUBLIC_BUCKET}`;

/**
 * Driver de producción: Neon Object Storage (compatible con S3, ramifica con la BD). Credenciales, endpoint y región vienen
 * de las variables estándar `AWS_*` que inyecta Neon (`neon deploy` las vuelca en `.env.local`); Neon exige path-style.
 * Los buckets creados desde `neon.ts` ya permiten PUT desde el navegador con URL firmada (CORS `*`; se puede restringir).
 */
export function createNeonStorage(): Storage {
  if (!process.env.AWS_ENDPOINT_URL_S3) throw new Error("Falta AWS_ENDPOINT_URL_S3 (almacenamiento Neon): ejecuta `neon deploy` o copia las variables AWS_*.");
  const client = new S3Client({ forcePathStyle: true });

  return {
    putPrivate: async (key, body, contentType) => {
      assertSafeKey(key);
      await client.send(new PutObjectCommand({ Bucket: PRIVATE_BUCKET, Key: key, Body: body, ContentType: contentType }));
    },
    getPrivate: async (key) => {
      assertSafeKey(key);
      const res = await client.send(new GetObjectCommand({ Bucket: PRIVATE_BUCKET, Key: key }));
      return Buffer.from(await res.Body!.transformToByteArray());
    },
    deletePrivate: async (key) => {
      assertSafeKey(key);
      await client.send(new DeleteObjectCommand({ Bucket: PRIVATE_BUCKET, Key: key }));
    },
    privateSize: async (key) => {
      assertSafeKey(key);
      const head = await client.send(new HeadObjectCommand({ Bucket: PRIVATE_BUCKET, Key: key })).catch((e: { name?: string }) => (e.name === "NotFound" ? null : Promise.reject(e)));
      return head?.ContentLength ?? null;
    },
    presignPrivateUpload: async (key, contentType, size) => {
      assertSafeKey(key);
      return getSignedUrl(client, new PutObjectCommand({ Bucket: PRIVATE_BUCKET, Key: key, ContentType: contentType, ContentLength: size }), { expiresIn: 900 });
    },
    presignPrivateDownload: async (key, ttlSeconds, filename) => {
      assertSafeKey(key);
      const command = new GetObjectCommand({ Bucket: PRIVATE_BUCKET, Key: key, ResponseContentDisposition: `attachment; filename="${filename.replace(/[^\w. -]/g, "_")}"` });
      return getSignedUrl(client, command, { expiresIn: ttlSeconds });
    },
    putPublic: async (key, body, contentType) => {
      assertSafeKey(key);
      await client.send(new PutObjectCommand({ Bucket: PUBLIC_BUCKET, Key: key, Body: body, ContentType: contentType, CacheControl: "public, max-age=31536000, immutable" }));
    },
    deletePublicPrefix: async (prefix) => {
      assertSafeKey(prefix);
      const listed = await client.send(new ListObjectsV2Command({ Bucket: PUBLIC_BUCKET, Prefix: `${prefix}/` }));
      const objects = (listed.Contents ?? []).flatMap((o) => (o.Key ? [{ Key: o.Key }] : []));
      if (objects.length) await client.send(new DeleteObjectsCommand({ Bucket: PUBLIC_BUCKET, Delete: { Objects: objects } }));
    },
    publicUrl: (key) => `${publicBase()}/${key}`,
  };
}
