import type { Metadata } from "next";

import { AccountSection } from "@/components/account/AccountSection";
import { UnverifiedWarning } from "@/components/auth/UnverifiedWarning";
import { ProfileForm } from "@/components/auth/ProfileForm";

export const metadata: Metadata = { title: "Mi perfil" };

export default function PerfilPage() {
  return (
    <AccountSection title="Mi perfil" lead="Así te conocemos. Puedes cambiar estos datos cuando quieras.">
      <UnverifiedWarning className="mb-5" />
      <ProfileForm />
    </AccountSection>
  );
}
