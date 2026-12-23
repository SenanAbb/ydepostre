import type { Metadata } from "next";

import { AccountGate } from "@/components/auth/AccountGate";
import { ProfileCard } from "@/components/auth/ProfileCard";
import { PageShell } from "@/components/ui/PageShell";

/** Zona privada: sin valor para buscadores. */
export const metadata: Metadata = { title: "Mi perfil", robots: { index: false, follow: false } };

export default function MiPerfilPage() {
  return (
    <PageShell eyebrow="Mi cuenta" title={<>Mi <span className="script">perfil</span></>} lead="Tus datos y tus preferencias.">
      <AccountGate>
        <ProfileCard />
      </AccountGate>
    </PageShell>
  );
}
