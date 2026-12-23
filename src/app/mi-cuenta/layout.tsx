import type { Metadata } from "next";
import type { ReactNode } from "react";

import { AccountSidebar } from "@/components/account/AccountSidebar";
import { AccountGate } from "@/components/auth/AccountGate";
import { PageShell } from "@/components/ui/PageShell";

/** Zona privada: sin valor para buscadores (cada sección pone su título). */
export const metadata: Metadata = { title: "Mi cuenta", robots: { index: false, follow: false } };

export default function MiCuentaLayout({ children }: { children: ReactNode }) {
  return (
    <PageShell eyebrow="Mi cuenta" title={<>Mi <span className="script">cuenta</span></>} lead="Tus datos, tus compras y tus preferencias, en un solo sitio.">
      <AccountGate>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start lg:gap-10">
          <AccountSidebar />
          <div className="min-w-0 max-w-[40rem]">{children}</div>
        </div>
      </AccountGate>
    </PageShell>
  );
}
