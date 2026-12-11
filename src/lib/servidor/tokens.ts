import "server-only";
// Tokens de acceso para usar Leaf por consola. El token se muestra una sola vez: en la base solo
// queda su huella. Cada uno dura 90 días y se puede revocar.
import { hashToken, nuevoToken } from "./claves";
import { consultar, primera } from "./db";
import type { CuentaCV } from "./cuentas-cv";

const MAXIMO = 5;
const DIAS = 90;

export type TokenCV = { id: number; creado: string; usado: string | null; expira: string };

export const listarTokens = (cuentaId: number) =>
  consultar<TokenCV>("select id, creado, usado, expira from tokens_cv where cuenta_id = $1 and expira > now() order by id desc", [cuentaId]);

/** Devuelve el token nuevo, o null si ya hay el máximo. */
export async function crearToken(cuentaId: number): Promise<string | null> {
  await consultar("delete from tokens_cv where expira < now()");
  if ((await listarTokens(cuentaId)).length >= MAXIMO) return null;
  const token = `leaf_${nuevoToken()}`;
  await consultar("insert into tokens_cv (cuenta_id, token_hash, expira) values ($1, $2, $3)", [
    cuentaId,
    hashToken(token),
    new Date(Date.now() + DIAS * 864e5).toISOString(),
  ]);
  return token;
}

export const revocarToken = (cuentaId: number, id: number) =>
  consultar("delete from tokens_cv where cuenta_id = $1 and id = $2", [cuentaId, id]);

/** ¿Alguna consola usó un token de la cuenta en los últimos 3 minutos? */
export const consolaConectada = async (cuentaId: number) =>
  !!(await primera("select 1 from tokens_cv where cuenta_id = $1 and expira > now() and usado > now() - interval '3 minutes'", [cuentaId]));

/** La cuenta del pedido, según su cabecera «Authorization: Bearer leaf_…». */
export async function cuentaDeToken(r: Request): Promise<CuentaCV | null> {
  const token = /^Bearer (leaf_[A-Za-z0-9_-]{20,100})$/.exec(r.headers.get("authorization") ?? "")?.[1];
  if (!token) return null;
  const t = await primera<{ cuenta_id: number }>(
    "update tokens_cv set usado = now() where token_hash = $1 and expira > now() returning cuenta_id",
    [hashToken(token)],
  );
  if (!t) return null;
  return primera<CuentaCV>("select id, correo, nombre from cuentas_cv where id = $1", [t.cuenta_id]).then((c) => c ?? null);
}
