/** Error general de un formulario (el de servidor o de conexión), anunciado a lectores de pantalla. No pinta nada si no hay mensaje. */
export function FormError({ message, align = "center" }: { message: string | null | undefined; align?: "center" | "left" }) {
  if (!message) return null;
  return (
    <p role="alert" className={`text-[0.95rem] font-semibold text-magenta ${align === "left" ? "text-left" : "text-center"}`}>
      {message}
    </p>
  );
}
