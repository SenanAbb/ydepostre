import type { Metadata } from "next";

import { AccountGate } from "@/components/auth/AccountGate";
import { ProfileCard } from "@/components/auth/ProfileCard";
import { PageShell } from "@/components/ui/PageShell";

export const metadata: Metadata = { title: "Mi perfil" };

export default function MiPerfilPage() {
  return (
    <PageShell eyebrow="Mi cuenta" title={<>Mi <span className="script">perfil</span></>} lead="Tus datos y tus preferencias.">
      <AccountGate>
        <ProfileCard />
      </AccountGate>
    </PageShell>
  );
}
