import "server-only";

import { createFsStorage } from "./fs-storage";
import { createR2Storage } from "./r2-storage";
import type { Storage } from "./types";

let instance: Storage | undefined;

/**
 * Almacenamiento activo: `STORAGE_DRIVER=r2` en producción; por defecto, carpeta local (solo desarrollo).
 * En producción sin R2 configurado es un error: los PDF no pueden quedar en el disco de una función serverless.
 */
export function storage(): Storage {
  if (!instance) {
    const driver = process.env.STORAGE_DRIVER ?? "fs";
    if (driver === "r2") instance = createR2Storage();
    else if (process.env.NODE_ENV === "production") throw new Error("Configura STORAGE_DRIVER=r2 y las variables R2_* para producción.");
    else instance = createFsStorage();
  }
  return instance;
}

export const isLocalStorage = () => (process.env.STORAGE_DRIVER ?? "fs") !== "r2";
