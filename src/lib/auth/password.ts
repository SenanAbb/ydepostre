import "server-only";

import bcrypt from "bcryptjs";

/** Coste de bcrypt. 12 ≈ 250 ms en un servidor normal: frena la fuerza bruta sin molestar al entrar. */
const COST = 12;

export const hashPassword = (plain: string) => bcrypt.hash(plain, COST);

/** Hash de relleno (de una contraseña aleatoria que nadie conoce), con el mismo coste, para gastar el mismo tiempo cuando la cuenta no existe. Constante: calcularlo al arrancar bloquearía ~250 ms. */
const DUMMY_HASH = "$2b$12$8X6NNv7tHXsNhzc25bJ2xemcwzJQn3k3vxsRcF7eazFfBVvjbTWNe";

/**
 * Compara la contraseña con el hash. Si no hay hash (cuenta inexistente o sin contraseña) hace igualmente
 * una comparación falsa: el tiempo de respuesta no revela si el correo existe.
 */
export async function verifyPassword(plain: string, hash: string | null | undefined): Promise<boolean> {
  const ok = await bcrypt.compare(plain, hash ?? DUMMY_HASH);
  return Boolean(hash) && ok;
}
