import Image from "next/image";

import logo from "@/assets/brand/logotipo-horizontal.svg";
import { ButtonLink } from "@/components/ui/Button";
import { Wave } from "@/components/ui/Wave";

/** 404 de marca: la página no existe (o no es para ti; las zonas privadas responden igual para no delatarse). */
export default function NotFound() {
  return (
    <main
      id="contenido"
      data-surface="crema"
      className="relative grid min-h-[70svh] place-items-center px-(--gutter) pb-20 pt-[calc(var(--header-h)+3rem)] text-center"
    >
      <div className="max-w-[30rem]">
        <Image src={logo} alt="¿Y de Postre?" className="mx-auto h-auto w-56 dark:brightness-0 dark:invert" />
        <h1 className="mt-8 text-h2">
          Esta página <span className="script">no existe</span>
        </h1>
        <p className="lead mt-3">Puede que el enlace esté mal escrito o que la página se haya movido. Vuelve al inicio y seguimos desde ahí.</p>
        <ButtonLink href="/" variant="sell" size="lg" className="mt-7">
          Volver al inicio
        </ButtonLink>
      </div>
      <Wave />
    </main>
  );
}
