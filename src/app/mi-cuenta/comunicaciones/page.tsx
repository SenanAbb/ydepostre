import type { Metadata } from "next";

import { AccountSection } from "@/components/account/AccountSection";
import { Communications } from "@/components/account/Communications";

export const metadata: Metadata = { title: "Comunicaciones" };

export default function ComunicacionesPage() {
  return (
    <AccountSection title="Comunicaciones" lead="Tú decides qué correos recibes. Puedes cambiarlo en cualquier momento.">
      <Communications />
    </AccountSection>
  );
}
