// Aviso en vivo de lo que cambia la consola, para que la pestaña abierta lo muestre al momento.
// Un solo proceso sirve a Leaf, así que basta un emisor en memoria (globalThis: sobrevive a la
// recarga en caliente de Next).
import { EventEmitter } from "node:events";
import type { DatosCV } from "@/lib/cv/tipos";

export type Cambio = { version: number; datos: DatosCV };

const global = globalThis as unknown as { __vivo?: EventEmitter };
const emisor = (global.__vivo ??= new EventEmitter().setMaxListeners(0));

export const publicar = (cuentaId: number, c: Cambio) => emisor.emit(String(cuentaId), c);

export function escuchar(cuentaId: number, f: (c: Cambio) => void) {
  emisor.on(String(cuentaId), f);
  return () => emisor.off(String(cuentaId), f);
}
