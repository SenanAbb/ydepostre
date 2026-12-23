import type { Metadata } from "next";

import { MyRecetarios } from "@/components/account/MyRecetarios";
import { AccountGate } from "@/components/auth/AccountGate";
import { PageShell } from "@/components/ui/PageShell";

/** Zona privada: sin valor para buscadores. */
export const metadata: Metadata = { title: "Mis recetarios", robots: { index: false, follow: false } };

/** Tus recetarios y el estado de cada compra (pagado, verificando comprobante, activado por la tienda) en una sola pantalla. */
export default function MisRecetariosPage() {
  return (
    <PageShell
      eyebrow="Mi cuenta"
      title={<>Mis <span className="script">recetarios</span></>}
      lead="Tus PDF y el estado de cada compra, en un solo sitio."
    >
      <AccountGate>
        <MyRecetarios />
      </AccountGate>
    </PageShell>
  );
}
