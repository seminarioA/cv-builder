// Transmisión (SSE) de los cambios hechos desde la consola. El navegador la abre con EventSource.
import { cuentaActual } from "@/lib/servidor/cuentas-cv";
import { primera } from "@/lib/servidor/db";
import { escuchar, type Cambio } from "@/lib/servidor/vivo";
import { consolaConectada } from "@/lib/servidor/tokens";
import { normalizarCV } from "@/lib/cv/tipos";

const DURACION = 10 * 60_000; // al vencer, el navegador se reconecta solo

export async function GET(r: Request) {
  const c = await cuentaActual();
  if (!c) return new Response(null, { status: 401 });
  const ahora = await primera<{ version: number; origen: string; datos: unknown }>(
    "select version, origen, datos from datos_cv where cuenta_id = $1",
    [c.id],
  );
  const conectada = await consolaConectada(c.id);
  const enc = new TextEncoder();
  let limpiar = () => {};
  const flujo = new ReadableStream({
    start(ctl) {
      const mandar = (x: object) => ctl.enqueue(enc.encode(`data: ${JSON.stringify(x)}\n\n`));
      // Al conectar: la versión actual. Con ella, tras un corte, la pestaña recupera lo que se perdió.
      mandar({ hola: true, consola: conectada, version: ahora?.version ?? 0, datos: ahora?.origen === "consola" ? normalizarCV(ahora.datos) : undefined });
      const quitar = escuchar(c.id, (x: Cambio) => mandar(x));
      // Cada 10 s: latido y estado de la consola (conectada si usó su token hace menos de 3 min).
      const latido = setInterval(() => {
        ctl.enqueue(enc.encode(": \n\n"));
        consolaConectada(c.id).then((consola) => {
          try {
            mandar({ consola });
          } catch {}
        });
      }, 10_000);
      const fin = setTimeout(() => limpiar(), DURACION);
      limpiar = () => {
        quitar();
        clearInterval(latido);
        clearTimeout(fin);
        try {
          ctl.close();
        } catch {}
      };
      r.signal.addEventListener("abort", limpiar);
    },
    cancel: () => limpiar(),
  });
  return new Response(flujo, {
    headers: {
      "content-type": "text/event-stream",
      "cache-control": "no-cache, no-transform",
      // Sin esto, Caddy podría comprimir la transmisión y retenerla.
      "content-encoding": "identity",
      "x-accel-buffering": "no",
    },
  });
}
