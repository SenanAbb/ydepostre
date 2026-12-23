/** Aviso interno para que el contador del menú se recargue cuando se resuelve una solicitud de eliminación. */
export const DELETION_CHANGED = "ydp:deletion-changed";
export const announceDeletionChange = () => window.dispatchEvent(new Event(DELETION_CHANGED));
