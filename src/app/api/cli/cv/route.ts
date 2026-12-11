// Leer y escribir el CV desde la terminal, con un token.
import { escribirDatos, leerDatos } from "@/lib/servidor/cuentas-cv";
import { cuerpoJson } from "@/lib/servidor/pedido";
import { cuentaDeToken } from "@/lib/servidor/tokens";
import { plantilla } from "@/lib/cv/plantillas";
import type { DatosCV } from "@/lib/cv/tipos";

const noAutorizado = () => Response.json({ error: "Token no válido, revocado o vencido." }, { status: 401 });

export async function GET(r: Request) {
  const c = await cuentaDeToken(r);
  if (!c) return noAutorizado();
  const { datos, plantilla: p } = await leerDatos(c.id);
  return Response.json({ correo: c.correo, plantilla: p, datos }, { headers: { "cache-control": "no-store" } });
}

export async function PUT(r: Request) {
  const c = await cuentaDeToken(r);
  if (!c) return noAutorizado();
  const p = await cuerpoJson<{ datos?: DatosCV; plantilla?: string }>(r);
  // Un CV completo: así un pedido a medias no borra nada.
  const d = p?.datos;
  if (!d || typeof d.nombres !== "string" || !Array.isArray(d.educacion) || !Array.isArray(d.experiencia))
    return Response.json({ error: "Envía el CV completo en «datos»." }, { status: 400 });
  await escribirDatos(c.id, { datos: d, plantilla: p.plantilla ? plantilla(p.plantilla).id : undefined }, "consola");
  return Response.json({ ok: true });
}
