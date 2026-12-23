"use client";

import { cn } from "@/lib/cn";

type Props = { checked: boolean; onChange: (next: boolean) => void; label: string; disabled?: boolean; describedBy?: string };

/** Interruptor accesible (role="switch"). Objetivo táctil de 44 px; el estado se anuncia por ARIA, no solo por color. */
export function Switch({ checked, onChange, label, disabled, describedBy }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-describedby={describedBy}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="group grid min-h-11 min-w-14 shrink-0 place-items-center"
    >
      <span className={cn("relative block h-8 w-14 rounded-full transition-colors duration-200", checked ? "bg-cobalt" : "bg-ink/25")}>
        <span
          className={cn(
            "absolute left-1 top-1 size-6 rounded-full bg-crema-50 shadow transition-transform duration-200 motion-reduce:transition-none",
            checked && "translate-x-6",
          )}
        />
      </span>
    </button>
  );
}
