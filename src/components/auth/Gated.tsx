import type { ReactNode } from "react";

/**
 * Puerta de acceso que NO deja de renderizar sus hijos: cuando hay un `blocker` (cargando, sin sesión, sin permiso)
 * lo muestra y mantiene el contenido oculto, en vez de sustituirlo. Así, en un layout, el segmento hijo siempre forma
 * parte del árbol prerenderizado (Next valida la navegación instantánea de todo el subárbol). El contenido nunca
 * lleva datos privados en el HTML: se cargan por API, que comprueba la sesión en servidor.
 * El `key` remonta el contenido cuando cambia la usuaria, para que vuelva a pedir sus datos tras entrar o salir.
 */
export function Gated({ blocker, userKey, children }: { blocker: ReactNode | null; userKey: string; children: ReactNode }) {
  return (
    <>
      {blocker}
      <div key={userKey} hidden={blocker !== null}>
        {children}
      </div>
    </>
  );
}
