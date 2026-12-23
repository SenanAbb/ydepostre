/** Error general de un formulario (el de servidor o de conexión), anunciado a lectores de pantalla. No pinta nada si no hay mensaje. */
export function FormError({ message }: { message: string | null | undefined }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-center text-[0.95rem] font-semibold text-magenta">
      {message}
    </p>
  );
}
