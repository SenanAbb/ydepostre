import type { Metadata } from "next";

import { DeletionRequests } from "@/components/admin/DeletionRequests";

export const metadata: Metadata = { title: "Solicitudes de eliminación" };

export default function SolicitudesEliminacionPage() {
  return <DeletionRequests />;
}
