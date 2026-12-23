import type { Metadata } from "next";

import { DangerZone } from "@/components/account/DangerZone";

export const metadata: Metadata = { title: "Zona de peligro" };

export default function ZonaDePeligroPage() {
  return <DangerZone />;
}
