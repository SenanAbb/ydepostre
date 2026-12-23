#!/usr/bin/env node
/**
 * Genera las imágenes web del front a partir de los originales de la clienta
 * (prototype/assets/img, que NO se modifican). Salida: src/assets/img/**.webp
 * Se importan estáticamente en el código → next/image obtiene medidas y blur automáticamente.
 *
 * Uso: npm run images
 */
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
// Los originales viven fuera de web/ (carpeta prototype/ del repo padre, no versionada aquí)
const from = join(root, "../prototype/assets/img");
const to = join(root, "src/assets/img");

// [origen, destino, ancho máximo, calidad]
const jobs = [
  // Hero
  ["tartas/branding/IMG_2366.webp", "hero/pina-invertida.webp", 1400, 78],
  // Portadas de recetario (mock)
  ["tartas/branding/IMG_0433.webp", "recetarios/clasicos-tres-leches.webp", 1000, 78],
  ["tartas/branding/IMG_0447.webp", "recetarios/roscas-horneados.webp", 1000, 78],
  ["tartas/branding/IMG_2568.webp", "recetarios/pie-limon-tartas.webp", 1000, 78],
  // Galería "Mis postres"
  ["tartas/branding/IMG_2374.webp", "galeria/torta-cumple.webp", 900, 76],
  ["tartas/branding/IMG_2390.webp", "galeria/tarta-fresa.webp", 900, 76],
  ["tartas/branding/IMG_0766.webp", "galeria/rosca-crema.webp", 900, 76],
  ["tartas/branding/IMG_2555.webp", "galeria/tiramisu.webp", 900, 76],
  ["tartas/branding/IMG_2565.webp", "galeria/brownies.webp", 900, 76],
  ["tartas/branding/IMG_2400.webp", "galeria/cheesecake-pistacho.webp", 900, 76],
  ["tartas/branding/IMG_6416.webp", "galeria/galletas.webp", 900, 76],
  ["tartas/branding/807218f4-c53f-4ddc-9462-e9388b0989d9.webp", "galeria/profiteroles.webp", 900, 76],
  ["tartas/branding/IMG_0449.webp", "galeria/rosca-fresa.webp", 900, 76],
  // Sobre mí (carrusel)
  ["chef/5cfe2f68-7e45-4035-8744-a837fa440eac.webp", "chef/nina-galletas.webp", 1000, 80],
  ["chef/IMG_8781.webp", "chef/chef-titulo.webp", 1000, 78],
  ["chef/IMG_3131.webp", "chef/batidora.webp", 1000, 78],
  ["chef/IMG_8545.webp", "chef/bolsa-marca.webp", 1000, 78],
  ["chef/51ec7ed1-667b-4691-876d-08b61b1e07dd.webp", "chef/decorando.webp", 1000, 78],
  ["chef/IMG_6303.webp", "chef/cajas.webp", 1000, 78],
];

let total = 0;
for (const [src, dst, width, quality] of jobs) {
  const out = join(to, dst);
  await mkdir(dirname(out), { recursive: true });
  const info = await sharp(join(from, src))
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .webp({ quality, effort: 5 })
    .toFile(out);
  total += info.size;
  console.log(`${dst.padEnd(40)} ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)} KB`);
}
console.log(`\nTotal: ${(total / 1024 / 1024).toFixed(2)} MB en ${jobs.length} imágenes`);
