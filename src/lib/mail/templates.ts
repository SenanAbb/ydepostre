import "server-only";

import { SITE } from "@/lib/site";

import { renderEmail } from "./layout";
import type { Mail } from "./send";

/** Correo de verificación de cuenta (el enlace lleva a /verificar-correo, que confirma con un POST). */
export function verifyEmailMail(to: string, name: string, token: string, hours: number): Mail {
  const url = `${SITE.url}/verificar-correo?token=${encodeURIComponent(token)}`;
  const { html, text } = renderEmail({
    preheader: "Confirma tu correo para poder comprar tus recetarios.",
    title: `¡Bienvenida, ${name}!`,
    paragraphs: [
      "Gracias por crear tu cuenta en ¿Y de Postre?. Solo falta confirmar que este correo es tuyo; así podrás comprar y descargar tus recetarios.",
    ],
    cta: { label: "Confirmar mi correo", url },
    footnote: `El enlace funciona durante ${hours} horas. Si no has creado tú esta cuenta, ignora este mensaje y no pasará nada.`,
  });
  return { to, subject: "Confirma tu correo · ¿Y de Postre?", html, text };
}

/** Correo de recuperación de contraseña (el enlace lleva a /restablecer-contrasena, que pide la nueva contraseña). */
export function resetPasswordMail(to: string, name: string, token: string, minutes: number): Mail {
  const url = `${SITE.url}/restablecer-contrasena?token=${encodeURIComponent(token)}`;
  const { html, text } = renderEmail({
    preheader: "Crea una contraseña nueva para tu cuenta.",
    title: "Crea tu contraseña nueva",
    paragraphs: [`Hola, ${name}. Hemos recibido una petición para cambiar la contraseña de tu cuenta de ¿Y de Postre?.`],
    cta: { label: "Crear contraseña nueva", url },
    footnote: `El enlace funciona una sola vez y durante ${minutes} minutos. Si no lo has pedido tú, ignora este mensaje: tu contraseña no cambiará.`,
  });
  return { to, subject: "Recupera tu contraseña · ¿Y de Postre?", html, text };
}

/** Aviso de seguridad tras cambiar la contraseña con el enlace del correo. */
export function passwordChangedMail(to: string, name: string): Mail {
  const { html, text } = renderEmail({
    preheader: "Tu contraseña se ha cambiado.",
    title: "Tu contraseña ha cambiado",
    paragraphs: [
      `Hola, ${name}. Te confirmamos que la contraseña de tu cuenta de ¿Y de Postre? se acaba de cambiar y hemos cerrado todas tus sesiones abiertas.`,
      "Si has sido tú, no tienes que hacer nada más.",
    ],
    footnote: "Si NO has sido tú, pide ya un enlace nuevo desde «¿Olvidaste tu contraseña?» y escríbenos respondiendo a este correo.",
  });
  return { to, subject: "Tu contraseña ha cambiado · ¿Y de Postre?", html, text };
}

/** A la usuaria: hemos recibido su solicitud de eliminación. */
export function deletionReceivedMail(to: string, name: string): Mail {
  const { html, text } = renderEmail({
    preheader: "Hemos recibido tu solicitud de eliminación de cuenta.",
    title: "Hemos recibido tu solicitud",
    paragraphs: [
      `Hola, ${name}. Hemos recibido tu solicitud para eliminar tu cuenta de ¿Y de Postre? y hemos suspendido tu cuenta mientras la revisamos.`,
      "La resolveremos en un máximo de 30 días y te lo confirmaremos por correo. Las compras y pagos se conservan de forma anónima porque la ley nos obliga a guardarlos.",
    ],
    footnote: "¿Te has arrepentido? Entra en tu cuenta con tu correo y contraseña y podrás reactivarla; la solicitud se cancelará.",
  });
  return { to, subject: "Hemos recibido tu solicitud de eliminación · ¿Y de Postre?", html, text };
}

/** A la usuaria: sus datos se han eliminado. */
export function deletionCompletedMail(to: string, name: string): Mail {
  const { html, text } = renderEmail({
    preheader: "Tu cuenta ha sido eliminada.",
    title: "Tu cuenta ha sido eliminada",
    paragraphs: [
      `Hola, ${name}. Hemos borrado tus datos personales (nombre, apellidos, correo, teléfono y contraseña) y cerrado tu cuenta.`,
      "Conservamos de forma anónima el registro de tus compras, que la ley nos obliga a guardar. Gracias por haber estado con nosotras.",
    ],
  });
  return { to, subject: "Tu cuenta ha sido eliminada · ¿Y de Postre?", html, text };
}

/** A la usuaria: no se ha podido eliminar la cuenta (con el motivo). */
export function deletionRejectedMail(to: string, name: string, note: string): Mail {
  const { html, text } = renderEmail({
    preheader: "No hemos podido eliminar tu cuenta todavía.",
    title: "No hemos podido eliminar tu cuenta",
    paragraphs: [`Hola, ${name}. Hemos revisado tu solicitud y de momento no podemos eliminar tu cuenta.`, `Motivo: ${note}`, "Tu cuenta sigue suspendida. Si quieres volver a usarla, entra con tu correo y contraseña y podrás reactivarla."],
    footnote: "Si tienes dudas, responde a este correo.",
  });
  return { to, subject: "Sobre tu solicitud de eliminación · ¿Y de Postre?", html, text };
}

/** A los admins: hay una solicitud nueva que resolver. */
export function deletionAdminNoticeMail(to: string, userLabel: string): Mail {
  const url = `${SITE.url}/admin/solicitudes-eliminacion`;
  const { html, text } = renderEmail({
    preheader: "Nueva solicitud de eliminación de cuenta.",
    title: "Nueva solicitud de eliminación",
    paragraphs: [`${userLabel} ha pedido eliminar su cuenta. Hay un plazo legal de 30 días para resolverla.`],
    cta: { label: "Revisar solicitudes", url },
  });
  return { to, subject: "Nueva solicitud de eliminación de cuenta", html, text };
}

/** Al usuario: su desbloqueo con comprobante se ha aprobado. */
export function unlockApprovedMail(to: string, name: string, title: string, slug: string): Mail {
  const { html, text } = renderEmail({
    preheader: `Ya puedes descargar «${title}».`,
    title: "¡Tu recetario está desbloqueado!",
    paragraphs: [`Hola, ${name}. Hemos revisado tu comprobante y ya tienes acceso a «${title}». Puedes descargarlo cuando quieras desde su página.`],
    cta: { label: "Ir a mi recetario", url: `${SITE.url}/recetarios/${slug}` },
  });
  return { to, subject: `Ya puedes descargar «${title}» · ¿Y de Postre?`, html, text };
}

/** Al usuario: su desbloqueo con comprobante se ha rechazado, con el motivo. */
export function unlockRejectedMail(to: string, name: string, title: string, slug: string, reason: string): Mail {
  const { html, text } = renderEmail({
    preheader: `No hemos podido verificar tu pago de «${title}».`,
    title: "No hemos podido verificar tu pago",
    paragraphs: [`Hola, ${name}. Hemos revisado el comprobante que enviaste para «${title}» y no hemos podido darlo por válido.`, `Motivo: ${reason}`, "Puedes volver a enviarlo corrigiendo lo indicado y lo revisaremos de nuevo."],
    cta: { label: "Volver a pedirlo", url: `${SITE.url}/recetarios/${slug}` },
  });
  return { to, subject: `Sobre tu pago de «${title}» · ¿Y de Postre?`, html, text };
}
