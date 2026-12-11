import "server-only";
// Cuota de quien usa Leaf sin cuenta, contada por dirección IP: borrar las cookies o cambiar de
// navegador no la reinicia. Quienes comparten una conexión comparten la cuota.
import { headers } from "next/headers";
import { hashToken } from "./claves";
import { consultar, primera } from "./db";
import { MAXIMO_SIN_CUENTA } from "@/lib/cv/cuota";
import type { DatosCV } from "@/lib/cv/tipos";
import { red } from "@/lib/cv/ip";

// La dirección la pone Caddy en x-forwarded-for (descarta la que mande el navegador). En la base
// solo queda su huella.
async function huella(): Promise<string> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
  return hashToken(`ip:${red(ip)}`);
}

export async function descargasRestantes(): Promise<number> {
  const f = await primera<{ n: number }>("select n from descargas_anonimas where token_hash = $1", [await huella()]);
  return Math.max(0, MAXIMO_SIN_CUENTA - (f?.n ?? 0));
}

/** Gasta una descarga. Devuelve cuántas quedan, o null si ya no había. */
export async function gastarDescarga(): Promise<number | null> {
  const quien = await huella();
  await consultar("insert into descargas_anonimas (token_hash) values ($1) on conflict do nothing", [quien]);
  // El tope va en la misma sentencia: dos pedidos a la vez no pueden pasarlo.
  const f = await primera<{ n: number }>(
    "update descargas_anonimas set n = n + 1, actualizado = now() where token_hash = $1 and n < $2 returning n",
    [quien, MAXIMO_SIN_CUENTA],
  );
  return f ? MAXIMO_SIN_CUENTA - f.n : null;
}

/** El contenido de lo descargado (sin cuenta, `cuenta_id` queda vacío). */
export async function anotarDescarga(cuentaId: number | null, formato: "pdf" | "docx", datos: DatosCV) {
  await consultar("insert into descargas_cv (cuenta_id, formato, datos) values ($1, $2, $3)", [cuentaId, formato, JSON.stringify(datos)]);
}
