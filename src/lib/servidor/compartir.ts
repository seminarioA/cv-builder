import "server-only";
// Compartir el CV con un enlace público de solo lectura. Quien tenga el enlace lo ve; se puede
// apagar o cambiar por otro en cualquier momento.
import { randomBytes } from "node:crypto";
import { consultar, primera } from "./db";
import { normalizarCV, type DatosCV } from "@/lib/cv/tipos";

export type EstadoCompartir = { activo: boolean; token: string | null };

const nuevo = () => randomBytes(18).toString("base64url");

export async function estadoCompartir(cuentaId: number): Promise<EstadoCompartir> {
  const f = await primera<{ token: string; activo: boolean }>("select token, activo from cv_compartidos where cuenta_id = $1", [cuentaId]);
  return { activo: f?.activo ?? false, token: f?.token ?? null };
}

export async function cambiarCompartir(cuentaId: number, accion: "activar" | "desactivar" | "renovar"): Promise<EstadoCompartir> {
  if (accion === "desactivar") await consultar("update cv_compartidos set activo = false where cuenta_id = $1", [cuentaId]);
  else if (accion === "renovar")
    await consultar(
      `insert into cv_compartidos (cuenta_id, token, activo) values ($1, $2, true)
       on conflict (cuenta_id) do update set token = excluded.token, activo = true, creado = now()`,
      [cuentaId, nuevo()],
    );
  else await consultar("insert into cv_compartidos (cuenta_id, token) values ($1, $2) on conflict (cuenta_id) do update set activo = true", [cuentaId, nuevo()]);
  return estadoCompartir(cuentaId);
}

/** El CV de un enlace público, o null si no existe o está apagado. */
export async function cvCompartido(token: string): Promise<DatosCV | null> {
  if (!/^[A-Za-z0-9_-]{16,40}$/.test(token)) return null;
  const f = await primera<{ datos: unknown }>(
    `select d.datos from cv_compartidos c join datos_cv d on d.cuenta_id = c.cuenta_id where c.token = $1 and c.activo`,
    [token],
  );
  return f ? normalizarCV(f.datos) : null;
}
