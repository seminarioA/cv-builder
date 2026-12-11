import "server-only";
// Cuota de quien usa Leaf sin cuenta. Se cuenta en la base; la cookie solo dice quién es.
import { cookies } from "next/headers";
import { hashToken, nuevoToken } from "./claves";
import { consultar, primera } from "./db";
import { MAXIMO_SIN_CUENTA } from "@/lib/cv/cuota";
import type { DatosCV } from "@/lib/cv/tipos";

const COOKIE = "lal_cv_anon";

export async function descargasRestantes(): Promise<number> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return MAXIMO_SIN_CUENTA;
  const f = await primera<{ n: number }>("select n from descargas_anonimas where token_hash = $1", [hashToken(token)]);
  return Math.max(0, MAXIMO_SIN_CUENTA - (f?.n ?? 0));
}

/** Gasta una descarga. Devuelve cuántas quedan, o null si ya no había. */
export async function gastarDescarga(): Promise<number | null> {
  const jar = await cookies();
  let token = jar.get(COOKIE)?.value;
  if (!token) {
    token = nuevoToken();
    jar.set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/leaf", maxAge: 365 * 86400 });
  }
  await consultar("insert into descargas_anonimas (token_hash) values ($1) on conflict do nothing", [hashToken(token)]);
  // El tope va en la misma sentencia: dos pedidos a la vez no pueden pasarlo.
  const f = await primera<{ n: number }>(
    "update descargas_anonimas set n = n + 1, actualizado = now() where token_hash = $1 and n < $2 returning n",
    [hashToken(token), MAXIMO_SIN_CUENTA],
  );
  return f ? MAXIMO_SIN_CUENTA - f.n : null;
}

/** El contenido de lo descargado (sin cuenta, `cuenta_id` queda vacío). */
export async function anotarDescarga(cuentaId: number | null, formato: "pdf" | "docx", datos: DatosCV) {
  await consultar("insert into descargas_cv (cuenta_id, formato, datos) values ($1, $2, $3)", [cuentaId, formato, JSON.stringify(datos)]);
}
