// Guardado del CV. Es una ruta con dirección fija (y no una acción del servidor) para que una
// pestaña abierta siga guardando aunque se publique una versión nueva de Leaf.
import { cuentaActual, escribirDatos } from "@/lib/servidor/cuentas-cv";
import { cuerpoJson } from "@/lib/servidor/pedido";
import { plantilla } from "@/lib/cv/plantillas";
import type { DatosCV } from "@/lib/cv/tipos";

export async function POST(r: Request) {
  const c = await cuentaActual();
  if (!c) return Response.json({ ok: false }, { status: 401 });
  const cambios = await cuerpoJson<{ datos?: DatosCV; paso?: number; plantilla?: string }>(r);
  if (!cambios) return Response.json({ ok: false }, { status: 400 });
  const paso = Number.isInteger(cambios.paso) ? Math.max(0, Math.min(20, cambios.paso!)) : undefined;
  await escribirDatos(c.id, { datos: cambios.datos, paso, plantilla: cambios.plantilla ? plantilla(cambios.plantilla).id : undefined });
  return Response.json({ ok: true });
}
