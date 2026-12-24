/** Punto de «hay cosas pendientes» para colocar sobre un elemento con `relative`. */
export function PendingDot({ className = "right-0 top-0" }: { className?: string }) {
  return (
    <span className={`pointer-events-none absolute ${className} size-2.5 rounded-full bg-magenta ring-2 ring-crema`}>
      <span className="sr-only">Hay avisos pendientes</span>
    </span>
  );
}
