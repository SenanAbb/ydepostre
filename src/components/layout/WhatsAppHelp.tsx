import { WhatsAppIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";
import { WHATSAPP, whatsappUrl } from "@/lib/site";

/**
 * Acceso directo a WhatsApp para consultas de pago o compra (siempre visible en la cabecera).
 * Círculo de 44 px (objetivo táctil); en pantallas muy anchas añade la palabra "WhatsApp".
 */
export function WhatsAppHelp({ className }: { className?: string }) {
  return (
    <a
      href={whatsappUrl(WHATSAPP.helpMessage)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Consultas por WhatsApp (se abre en otra pestaña)"
      title="¿Dudas sobre un pago o una compra? Escríbenos"
      className={cn(
        "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full bg-gold text-cobalt-900 transition-colors [@media(hover:hover)]:hover:bg-gold-300 2xl:px-5",
        className,
      )}
    >
      <WhatsAppIcon className="size-6" />
      <span className="hidden text-[0.95rem] font-semibold 2xl:inline">WhatsApp</span>
    </a>
  );
}
