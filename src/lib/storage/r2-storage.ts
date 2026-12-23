import "server-only";

import { DeleteObjectCommand, DeleteObjectsCommand, GetObjectCommand, ListObjectsV2Command, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { assertSafeKey, type Storage } from "./types";

function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Falta ${name} (almacenamiento R2).`);
  return value;
}

/**
 * Driver de producción: Cloudflare R2 (compatible con S3). Dos buckets: uno PRIVADO para los PDF y otro PÚBLICO
 * (con dominio propio o r2.dev) para las imágenes procesadas. Para subir desde el navegador con URL firmada, el bucket
 * privado necesita una regla CORS que permita PUT desde el dominio del sitio.
 */
export function createR2Storage(): Storage {
  const client = new S3Client({
    region: "auto",
    endpoint: `https://${env("R2_ACCOUNT_ID")}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: env("R2_ACCESS_KEY_ID"), secretAccessKey: env("R2_SECRET_ACCESS_KEY") },
  });
  const privateBucket = env("R2_BUCKET_PRIVATE");
  const publicBucket = env("R2_BUCKET_PUBLIC");
  const publicBase = env("R2_PUBLIC_URL").replace(/\/$/, "");

  return {
    putPrivate: async (key, body, contentType) => {
      assertSafeKey(key);
      await client.send(new PutObjectCommand({ Bucket: privateBucket, Key: key, Body: body, ContentType: contentType }));
    },
    getPrivate: async (key) => {
      assertSafeKey(key);
      const res = await client.send(new GetObjectCommand({ Bucket: privateBucket, Key: key }));
      return Buffer.from(await res.Body!.transformToByteArray());
    },
    deletePrivate: async (key) => {
      assertSafeKey(key);
      await client.send(new DeleteObjectCommand({ Bucket: privateBucket, Key: key }));
    },
    presignPrivateUpload: async (key, contentType) => {
      assertSafeKey(key);
      return getSignedUrl(client, new PutObjectCommand({ Bucket: privateBucket, Key: key, ContentType: contentType }), { expiresIn: 900 });
    },
    presignPrivateDownload: async (key, ttlSeconds, filename) => {
      assertSafeKey(key);
      const command = new GetObjectCommand({ Bucket: privateBucket, Key: key, ResponseContentDisposition: `attachment; filename="${filename.replace(/[^\w. -]/g, "_")}"` });
      return getSignedUrl(client, command, { expiresIn: ttlSeconds });
    },
    putPublic: async (key, body, contentType) => {
      assertSafeKey(key);
      await client.send(new PutObjectCommand({ Bucket: publicBucket, Key: key, Body: body, ContentType: contentType, CacheControl: "public, max-age=31536000, immutable" }));
    },
    deletePublicPrefix: async (prefix) => {
      assertSafeKey(prefix);
      const listed = await client.send(new ListObjectsV2Command({ Bucket: publicBucket, Prefix: `${prefix}/` }));
      const objects = (listed.Contents ?? []).flatMap((o) => (o.Key ? [{ Key: o.Key }] : []));
      if (objects.length) await client.send(new DeleteObjectsCommand({ Bucket: publicBucket, Delete: { Objects: objects } }));
    },
    publicUrl: (key) => `${publicBase}/${key}`,
  };
}
