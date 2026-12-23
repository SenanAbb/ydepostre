import "server-only";

import nodemailer, { type Transporter } from "nodemailer";

export type Mail = { to: string; subject: string; html: string; text: string };

const isProd = process.env.NODE_ENV === "production";
const FROM = process.env.MAIL_FROM ?? "¿Y de Postre? <no-reply@ydepostre.example>";

let transporter: Transporter | undefined;

/** SMTP configurado por variables de entorno (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS). Se crea en el primer envío. */
function smtp(): Transporter | null {
  const host = process.env.SMTP_HOST;
  if (!host) return null;
  const port = Number(process.env.SMTP_PORT ?? 587);
  const user = process.env.SMTP_USER;
  transporter ??= nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: user ? { user, pass: process.env.SMTP_PASS } : undefined,
  });
  return transporter;
}

/**
 * Envía un correo. Sin SMTP_HOST en desarrollo no sale nada de la máquina: el correo se imprime en la consola del
 * servidor (con sus enlaces) para poder probar los flujos. Sin SMTP_HOST en producción es un error de configuración.
 */
export async function sendMail(mail: Mail): Promise<void> {
  const transport = smtp();
  if (!transport) {
    if (isProd) throw new Error("Falta SMTP_HOST: no se pueden enviar correos.");
    console.info(`\n✉  [correo de desarrollo] Para: ${mail.to}\n   Asunto: ${mail.subject}\n${mail.text}\n`);
    return;
  }
  await transport.sendMail({ from: FROM, ...mail });
}
