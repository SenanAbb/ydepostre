import type { Metadata } from "next";

import { UnlocksAdmin } from "@/components/admin/UnlocksAdmin";

export const metadata: Metadata = { title: "Desbloqueos" };

export default function DesbloqueosPage() {
  return <UnlocksAdmin />;
}
