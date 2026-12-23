import "server-only";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/generated/prisma/client";

/**
 * Cliente de Prisma (una sola instancia por proceso; en desarrollo sobrevive a las recargas en caliente).
 * Usa DATABASE_URL, que en Neon es la conexión con pooler (muchas conexiones cortas).
 * Se crea en el primer uso, no al importar: así `next build` en CI no necesita la variable.
 */
function create() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("Falta DATABASE_URL (ver web/.env.example).");
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

const globalForDb = globalThis as unknown as { prisma?: PrismaClient };
const client = () => (globalForDb.prisma ??= create());

export const db = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const real = client();
    const value = Reflect.get(real, prop);
    return typeof value === "function" ? value.bind(real) : value;
  },
});
