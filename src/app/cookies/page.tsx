import type { Metadata } from "next";

import { LegalStub } from "@/components/ui/LegalStub";

export const metadata: Metadata = { title: "Política de cookies", robots: { index: false, follow: true } };

export default function CookiesPage() {
  return <LegalStub title="Política de cookies" />;
}
