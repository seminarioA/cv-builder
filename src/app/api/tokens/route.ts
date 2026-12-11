// Los tokens de consola se crean y revocan desde la sesión del navegador.
import { cuentaActual } from "@/lib/servidor/cuentas-cv";
import { cuerpoJson } from "@/lib/servidor/pedido";
import { crearToken, listarTokens, revocarToken } from "@/lib/servidor/tokens";

const sinCache = { "cache-control": "no-store" };

export async function GET() {
  const c = await cuentaActual();
  if (!c) return Response.json([], { status: 401 });
  return Response.json(await listarTokens(c.id), { headers: sinCache });
}

export async function POST(r: Request) {
  const c = await cuentaActual();
  if (!c) return Response.json({ ok: false }, { status: 401 });
  const p = await cuerpoJson<{ revocar?: number }>(r);
  if (!p) return Response.json({ ok: false }, { status: 400 });
  if (Number.isInteger(p.revocar)) {
    await revocarToken(c.id, p.revocar!);
    return Response.json({ ok: true });
  }
  const token = await crearToken(c.id);
  return Response.json({ ok: !!token, token }, { headers: sinCache });
}
