import type { Metadata } from "next";

import { PaymentsAdmin } from "@/components/admin/PaymentsAdmin";

export const metadata: Metadata = { title: "Pagos" };

export default function PagosPage() {
  return <PaymentsAdmin />;
}
