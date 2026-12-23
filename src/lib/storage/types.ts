/**
 * Almacenamiento de archivos con dos zonas:
 *  - PRIVADA: los PDF. Nunca tienen URL pública; solo se leen en servidor o con una URL firmada de corta vida.
 *  - PÚBLICA: las imágenes ya procesadas (portada, páginas de muestra, miniaturas desenfocadas).
 */
export type Storage = {
  putPrivate(key: string, body: Buffer, contentType: string): Promise<void>;
  getPrivate(key: string): Promise<Buffer>;
  deletePrivate(key: string): Promise<void>;
  /** Tamaño en bytes de un archivo privado, sin descargarlo (`null` si no existe). */
  privateSize(key: string): Promise<number | null>;
  /** URL temporal para que el NAVEGADOR suba el PDF directamente (PUT) con tipo y TAMAÑO fijados en la firma. `null` si el driver lo recibe por la propia API. */
  presignPrivateUpload(key: string, contentType: string, size: number): Promise<string | null>;
  /** URL temporal de descarga de un archivo privado (la descarga real de recetarios comprados la usará en el flujo de compra). */
  presignPrivateDownload(key: string, ttlSeconds: number, filename: string): Promise<string>;
  putPublic(key: string, body: Buffer, contentType: string): Promise<void>;
  deletePublicPrefix(prefix: string): Promise<void>;
  /** URL pública (o relativa al sitio) de una imagen de la zona pública. */
  publicUrl(key: string): string;
};

/** Claves seguras: segmentos simples, sin `..`, sin barras iniciales ni caracteres raros. */
export function assertSafeKey(key: string): void {
  if (!/^[a-zA-Z0-9._-]+(\/[a-zA-Z0-9._-]+)*$/.test(key) || key.split("/").some((s) => s === "." || s === "..")) {
    throw new Error(`Clave de almacenamiento no válida: ${key}`);
  }
}
