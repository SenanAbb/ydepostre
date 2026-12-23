"use client";

import { useSyncExternalStore } from "react";

import { MoonIcon, SunIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";
import { setTheme } from "@/lib/theme-client";
import type { Theme } from "@/lib/theme";

/** El tema vive en `data-theme` de <html> (lo fija el script de <head>): se lee de ahí para que la pantalla nunca lo contradiga. */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}
const read = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

const OPTIONS: { value: Theme; label: string; hint: string; Icon: typeof SunIcon }[] = [
  { value: "light", label: "Claro", hint: "El de siempre: crema y rosa.", Icon: SunIcon },
  { value: "dark", label: "Oscuro", hint: "Azul profundo, más cómodo de noche.", Icon: MoonIcon },
];

/** Selector de apariencia (claro por defecto). El servidor pinta «Claro»; el cliente se ajusta a lo elegido al hidratar. */
export function ThemePreference() {
  const theme = useSyncExternalStore(subscribe, read, () => "light" as Theme);
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-semibold text-cobalt">Apariencia</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {OPTIONS.map(({ value, label, hint, Icon }) => {
          const on = theme === value;
          return (
            <label
              key={value}
              className={cn(
                "flex min-h-16 cursor-pointer items-center gap-3.5 rounded-2xl border-2 p-4 transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-magenta",
                on ? "border-cobalt bg-cobalt/10" : "border-ink/15 [@media(hover:hover)]:hover:border-cobalt/50",
              )}
            >
              <input type="radio" name="theme" value={value} checked={on} onChange={() => setTheme(value)} className="sr-only" />
              <span className={cn("grid size-11 shrink-0 place-items-center rounded-full", on ? "bg-cobalt text-crema-50" : "bg-rosa text-cobalt")}>
                <Icon className="size-6" />
              </span>
              <span className="min-w-0">
                <span className="block font-bold text-cobalt">{label}</span>
                <span className="block text-sm text-ink-soft">{hint}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
