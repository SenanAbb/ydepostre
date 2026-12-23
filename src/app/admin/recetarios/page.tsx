import type { Metadata } from "next";

import { RecetariosAdmin } from "@/components/admin/recetarios/RecetariosAdmin";

export const metadata: Metadata = { title: "Recetarios" };

export default function RecetariosAdminPage() {
  return <RecetariosAdmin />;
}
