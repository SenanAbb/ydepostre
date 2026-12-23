import type { Metadata } from "next";

import { UsersAdmin } from "@/components/admin/UsersAdmin";

export const metadata: Metadata = { title: "Usuarios" };

export default function UsuariosPage() {
  return <UsersAdmin />;
}
