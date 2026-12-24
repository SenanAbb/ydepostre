import type { Metadata } from "next";

import { AccountSection } from "@/components/account/AccountSection";
import { Purchases } from "@/components/account/Purchases";

export const metadata: Metadata = { title: "Compras y pagos" };

export default function ComprasPage() {
  return (
    <AccountSection title="Compras y pagos" lead="Tus pedidos y el estado de cada pago.">
      <Purchases />
    </AccountSection>
  );
}
