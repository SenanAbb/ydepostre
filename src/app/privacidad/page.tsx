import type { Metadata } from "next";

import { LegalStub } from "@/components/ui/LegalStub";

export const metadata: Metadata = { title: "Política de privacidad", robots: { index: false, follow: true } };

export default function PrivacidadPage() {
  return <LegalStub title="Política de privacidad" />;
}
