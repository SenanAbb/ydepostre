export type AuthView = "login" | "register" | "forgot";

/** Props comunes de cada vista del modal de acceso. */
export type AuthViewProps = {
  /** id del título (lo usa el modal como nombre accesible). */
  titleId: string;
  onSwitch: (view: AuthView) => void;
  onClose: () => void;
};
