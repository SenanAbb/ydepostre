import type { Metadata } from "next";
import type { ReactNode } from "react";

import { SectionSidebar } from "@/components/account/SectionSidebar";
import { AdminGate } from "@/components/admin/AdminGate";
import { PageShell } from "@/components/ui/PageShell";
import { ADMIN_SECTIONS } from "@/lib/content";

/** Zona privada del equipo: sin valor para buscadores. */
export const metadata: Metadata = { title: { default: "Administración", template: "%s · Administración" }, robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <PageShell eyebrow="Administración" title={<>Panel de <span className="script">administración</span></>} lead="Gestión de la tienda y de las cuentas.">
      <AdminGate>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start lg:gap-10">
          <SectionSidebar label="Secciones de administración" sections={ADMIN_SECTIONS} />
          <div className="min-w-0 max-w-[48rem]">{children}</div>
        </div>
      </AdminGate>
    </PageShell>
  );
}
