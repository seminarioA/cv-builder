// Antes de cada descarga: con cuenta no hay tope; sin cuenta, se gasta una de la cuota. En los
// dos casos queda guardado el contenido del CV descargado, como JSON.
import { cuentaActual } from "@/lib/servidor/cuentas-cv";
import { anotarDescarga, gastarDescarga } from "@/lib/servidor/descargas";
import { cuerpoJson } from "@/lib/servidor/pedido";
import { normalizarCV } from "@/lib/cv/tipos";

export async function POST(r: Request) {
  const p = await cuerpoJson<{ formato?: string; datos?: unknown }>(r);
  if (!p || (p.formato !== "pdf" && p.formato !== "docx") || !p.datos) return Response.json({ ok: false }, { status: 400 });
  const c = await cuentaActual();
  let quedan: number | null = null;
  if (!c) {
    quedan = await gastarDescarga();
    if (quedan === null) return Response.json({ ok: false, quedan: 0 });
  }
  await anotarDescarga(c?.id ?? null, p.formato, normalizarCV(p.datos));
  return Response.json({ ok: true, quedan });
}
