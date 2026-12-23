import "server-only";

import { createFsStorage } from "./fs-storage";
import { createNeonStorage } from "./neon-storage";
import type { Storage } from "./types";

let instance: Storage | undefined;
const driverName = () => process.env.STORAGE_DRIVER ?? "fs";

/**
 * Almacenamiento activo: `STORAGE_DRIVER=neon` en producción; por defecto, carpeta local (solo desarrollo).
 * En producción sin Neon configurado es un error: los PDF no pueden quedar en el disco de una función serverless.
 */
export function storage(): Storage {
  if (!instance) {
    const driver = driverName();
    if (driver === "neon") instance = createNeonStorage();
    else if (process.env.NODE_ENV === "production") throw new Error("Configura STORAGE_DRIVER=neon y las variables AWS_* de Neon para producción.");
    else instance = createFsStorage();
  }
  return instance;
}

export const isLocalStorage = () => driverName() !== "neon";
