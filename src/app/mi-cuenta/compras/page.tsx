import type { Metadata } from "next";

import { AccountSection } from "@/components/account/AccountSection";
import { Purchases } from "@/components/account/Purchases";
import { getCatalog } from "@/lib/recetarios/catalog";

export const metadata: Metadata = { title: "Compras y pagos" };

export default async function ComprasPage() {
  const catalog = await getCatalog();
  return (
    <AccountSection title="Compras y pagos" lead="Tus pedidos y el estado de cada pago.">
      <Purchases catalog={catalog} />
    </AccountSection>
  );
}
