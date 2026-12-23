import Image from "next/image";

import { cn } from "@/lib/cn";
import type { Recetario } from "@/lib/content";

/**
 * Imagen del recetario: su portada real, algo inclinada, sobre la carta de la pastelera (segunda página).
 * Sirve para cualquier recetario sin depender de fotos de postres. Reutilizable en tarjetas, cabecera y biblioteca.
 */
export function RecetarioCover({ r, sizes, className }: { r: Recetario; sizes: string; className?: string }) {
  const letter = r.pages[1];
  return (
    <div className={cn("relative grid place-items-center overflow-hidden bg-rosa-200", className)}>
      {/* Brillo suave de fondo para dar profundidad */}
      <span aria-hidden="true" className="absolute left-1/2 top-1/2 size-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-crema-50/60 blur-2xl" />
      <div className="relative aspect-[596/842] h-[80%] -translate-x-[15%]">
        {letter ? (
          <Image
            src={letter.src}
            alt=""
            width={letter.width}
            height={letter.height}
            unoptimized
            className="absolute inset-0 size-full translate-x-[34%] rotate-[7deg] rounded-md object-cover shadow-[0_10px_24px_-10px_rgb(38_42_58/0.45)]"
          />
        ) : null}
        <Image
          src={r.cover}
          alt={`Portada del recetario de ${r.title}`}
          fill
          placeholder="blur"
          sizes={sizes}
          className="-rotate-[4deg] rounded-md object-cover shadow-[0_16px_32px_-12px_rgb(38_42_58/0.55)]"
        />
      </div>
    </div>
  );
}
