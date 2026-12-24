/** Avisos internos para que los contadores de la barra se recarguen cuando algo cambia en una pantalla. */
export const DELETION_CHANGED = "ydp:deletion-changed";
export const NOTIFICATIONS_CHANGED = "ydp:notifications-changed";

export const announceDeletionChange = () => window.dispatchEvent(new Event(DELETION_CHANGED));
export const announceNotificationsChange = () => window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED));
export const UNLOCKS_CHANGED = "ydp:unlocks-changed";
export const announceUnlocksChange = () => window.dispatchEvent(new Event(UNLOCKS_CHANGED));
