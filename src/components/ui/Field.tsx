"use client";

import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";

import { cn } from "@/lib/cn";

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  label: string;
  error?: string;
  hint?: string;
  /** Elemento pegado al borde derecho del campo (p. ej. mostrar contraseña). */
  trailing?: ReactNode;
};

/** Campo de texto con etiqueta visible, ayuda y error enlazados por ARIA. Superficie clara (modales, formularios). */
export function TextField({ label, error, hint, trailing, className, ...input }: TextFieldProps) {
  const id = useId();
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-err` : null].filter(Boolean).join(" ") || undefined;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block px-1 text-sm font-semibold text-cobalt">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "w-full rounded-full border-2 bg-white px-5 py-3 text-ink placeholder:text-ink-soft/60",
            error ? "border-magenta" : "border-ink/20",
            trailing ? "pr-24" : null,
            className,
          )}
          {...input}
        />
        {trailing ? <div className="absolute inset-y-0 right-1.5 flex items-center">{trailing}</div> : null}
      </div>
      {hint && !error ? (
        <p id={`${id}-hint`} className="mt-1.5 [text-wrap:wrap] px-2 text-[0.85rem] text-ink-soft">
          {hint}
        </p>
      ) : null}
      <p id={`${id}-err`} aria-live="polite" className={cn("[text-wrap:wrap] px-2 text-[0.85rem] font-medium text-magenta", error && "mt-1.5")}>
        {error}
      </p>
    </div>
  );
}

/** Campo de contraseña con botón para mostrarla/ocultarla (útil sobre todo en móvil). */
export function PasswordField(props: Omit<TextFieldProps, "type" | "trailing">) {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          className="min-h-11 rounded-full px-3 text-sm font-semibold text-cobalt underline-offset-2 [@media(hover:hover)]:hover:underline"
        >
          {visible ? "Ocultar" : "Mostrar"}
        </button>
      }
    />
  );
}

type CheckFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "type"> & {
  label: ReactNode;
  error?: string;
};

/** Casilla con texto (puede llevar enlaces). Toda la fila es clicable. */
export function CheckField({ label, error, ...input }: CheckFieldProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-[0.9rem] leading-snug text-ink-soft">
        <input
          id={id}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
          className="mt-0.5 size-5 shrink-0 cursor-pointer accent-cobalt"
          {...input}
        />
        <span>{label}</span>
      </label>
      <p id={`${id}-err`} aria-live="polite" className={cn("[text-wrap:wrap] px-1 text-[0.85rem] font-medium text-magenta", error && "mt-1.5")}>
        {error}
      </p>
    </div>
  );
}
