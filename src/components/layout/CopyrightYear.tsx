import { cacheLife } from "next/cache";

/** Año actual, cacheado: con Cache Components no se puede leer la hora al prerenderizar. */
export async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
