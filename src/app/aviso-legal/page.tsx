import type { Metadata } from "next";

import { LegalStub } from "@/components/ui/LegalStub";

export const metadata: Metadata = { title: "Aviso legal", robots: { index: false, follow: true } };

export default function AvisoLegalPage() {
  return <LegalStub title="Aviso legal" />;
}
