import { cuentaActual } from "@/lib/servidor/cuentas-cv";
import { cambiarCompartir, estadoCompartir } from "@/lib/servidor/compartir";
import { cuerpoJson } from "@/lib/servidor/pedido";

const sinCache = { "cache-control": "no-store" };

export async function GET() {
  const c = await cuentaActual();
  if (!c) return Response.json({ activo: false, token: null }, { status: 401 });
  return Response.json(await estadoCompartir(c.id), { headers: sinCache });
}

export async function POST(r: Request) {
  const c = await cuentaActual();
  if (!c) return Response.json({ ok: false }, { status: 401 });
  const p = await cuerpoJson<{ accion?: string }>(r);
  if (!p || (p.accion !== "activar" && p.accion !== "desactivar" && p.accion !== "renovar")) return Response.json({ ok: false }, { status: 400 });
  return Response.json(await cambiarCompartir(c.id, p.accion), { headers: sinCache });
}
