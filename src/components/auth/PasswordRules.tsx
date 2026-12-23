import { CheckIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";
import { PASSWORD_RULES } from "@/lib/validation";

/** Lista de requisitos que se van marcando mientras se escribe la contraseña. */
export function PasswordRules({ value }: { value: string }) {
  return (
    <ul aria-label="Requisitos de la contraseña" className="flex flex-wrap gap-x-4 gap-y-1 px-2 pb-1 text-[0.85rem]">
      {PASSWORD_RULES.map((rule) => {
        const ok = rule.test(value);
        return (
          <li key={rule.id} className={cn("flex items-center gap-1.5 transition-colors", ok ? "text-cobalt" : "text-ink-soft")}>
            <span
              aria-hidden="true"
              className={cn(
                "grid size-4 place-items-center rounded-full border transition-colors",
                ok ? "border-cobalt bg-cobalt text-crema-50" : "border-ink/30",
              )}
            >
              {ok ? <CheckIcon className="size-3" /> : null}
            </span>
            {rule.label}
            <span className="sr-only">{ok ? "(cumplido)" : "(pendiente)"}</span>
          </li>
        );
      })}
    </ul>
  );
}
