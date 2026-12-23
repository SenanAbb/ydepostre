import { ListSkeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return <ListSkeleton rows={4} label="Cargando la sección…" />;
}
