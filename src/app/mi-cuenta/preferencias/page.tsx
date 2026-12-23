import type { Metadata } from "next";

import { AccountSection } from "@/components/account/AccountSection";
import { ThemePreference } from "@/components/account/ThemePreference";

export const metadata: Metadata = { title: "Preferencias" };

export default function PreferenciasPage() {
  return (
    <AccountSection title="Preferencias" lead="Cómo quieres ver la web. Se guarda en este dispositivo.">
      <ThemePreference />
    </AccountSection>
  );
}
