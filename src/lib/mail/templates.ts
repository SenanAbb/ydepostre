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
