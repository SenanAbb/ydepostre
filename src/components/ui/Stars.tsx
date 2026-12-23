import { cn } from "@/lib/cn";

const STAR =
  "M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.3 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z";

/** Valoración con estrellas accesibles (texto alternativo, no 5 glifos "★"). */
export function Stars({ value, className }: { value: number; className?: string }) {
  const full = Math.round(value);
  return (
    <span
      role="img"
      aria-label={`Valoración: ${value.toFixed(1).replace(".", ",")} de 5`}
      className={cn("inline-flex gap-0.5 text-gold-600", className)}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24" className="size-4" aria-hidden="true">
          <path d={STAR} fill={i < full ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      ))}
    </span>
  );
}
