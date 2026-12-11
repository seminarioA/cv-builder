// Pedidos del navegador a las rutas fijas de Leaf.
import type { DatosCV } from "@/lib/cv/tipos";

const enviar = (ruta: string, cuerpo: unknown, extra?: RequestInit) =>
  fetch(`/leaf/api/${ruta}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(cuerpo), ...extra });

export async function guardarDatos(cambios: { datos?: DatosCV; paso?: number; plantilla?: string }, alSalir = false): Promise<{ ok: boolean }> {
  // «keepalive» permite que el último guardado salga aunque se esté cerrando la pestaña.
  const r = await enviar("datos", cambios, alSalir ? { keepalive: true } : undefined);
  return { ok: r.ok };
}

export async function pedirDescarga(formato: "pdf" | "docx", datos: DatosCV): Promise<{ ok: boolean; quedan: number | null }> {
  const r = await enviar("descarga", { formato, datos });
  if (!r.ok) throw new Error("No se pudo registrar la descarga.");
  return r.json();
}
