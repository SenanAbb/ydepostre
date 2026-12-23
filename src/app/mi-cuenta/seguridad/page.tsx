import type { Metadata } from "next";

import { AccountSection } from "@/components/account/AccountSection";
import { PasswordForm } from "@/components/account/PasswordForm";

export const metadata: Metadata = { title: "Seguridad" };

export default function SeguridadPage() {
  return (
    <AccountSection title="Seguridad" lead="Cambia tu contraseña. Cerraremos tus otras sesiones abiertas.">
      <PasswordForm />
    </AccountSection>
  );
}
