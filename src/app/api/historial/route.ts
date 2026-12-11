import { cuentaActual } from "@/lib/servidor/cuentas-cv";
import { leerHistorial } from "@/lib/servidor/historial";

export async function GET() {
  const c = await cuentaActual();
  if (!c) return Response.json([], { status: 401 });
  return Response.json(await leerHistorial(c.id), { headers: { "cache-control": "no-store" } });
}
