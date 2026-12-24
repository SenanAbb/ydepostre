import type { Metadata } from "next";
import type { ReactNode } from "react";

import { AdminBand } from "@/components/admin/AdminBand";
import { AdminGate } from "@/components/admin/AdminGate";
import { AdminNav } from "@/components/admin/AdminNav";
import { ADMIN_WIDTH, AdminShell } from "@/components/admin/AdminShell";

/** Zona privada del equipo: sin valor para buscadores. */
export const metadata: Metadata = { title: { default: "Administración", template: "%s · Administración" }, robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AdminShell>
      <AdminGate>
        <AdminBand />
        <AdminNav />
        <div className={`${ADMIN_WIDTH} min-w-0 pb-20 pt-8 sm:pt-10`}>{children}</div>
      </AdminGate>
    </AdminShell>
  );
}
