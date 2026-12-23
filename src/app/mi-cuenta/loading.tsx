import { AccountSectionSkeleton } from "@/components/account/AccountSectionSkeleton";

/** Se pinta al instante al cambiar de sección: el menú sigue vivo y solo el contenido espera. */
export default function Loading() {
  return <AccountSectionSkeleton />;
}
