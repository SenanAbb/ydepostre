import Image from "next/image";

import logo from "@/assets/brand/logotipo-horizontal.svg";
import { ButtonLink } from "@/components/ui/Button";

/** 404 de marca. Mientras se construye el front, también cubre las pantallas aún no hechas. */
export default function NotFound() {
  return (
    <main
      id="contenido"
      data-surface="crema"
      className="grid min-h-[70svh] place-items-center px-(--gutter) pb-20 pt-[calc(var(--header-h)+3rem)] text-center"
    >
      <div className="max-w-[30rem]">
        <Image src={logo} alt="¿Y de Postre?" className="mx-auto h-auto w-56" />
        <h1 className="mt-8 text-h2">
          Esta pantalla aún está en el <span className="script">horno</span>
        </h1>
        <p className="lead mt-3">
          Estamos construyendo la web paso a paso. Esta página todavía no está lista, pero la landing sí.
        </p>
        <ButtonLink href="/" variant="sell" size="lg" className="mt-7">
          Volver al inicio
        </ButtonLink>
      </div>
    </main>
  );
}
