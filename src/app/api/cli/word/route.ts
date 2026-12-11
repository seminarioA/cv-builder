// El CV guardado, en Word.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { leerDatos } from "@/lib/servidor/cuentas-cv";
import { anotarDescarga } from "@/lib/servidor/descargas";
import { cuentaDeToken } from "@/lib/servidor/tokens";
import { armarDocx, plantilla } from "@/lib/cv/plantillas";

export async function GET(r: Request) {
  const c = await cuentaDeToken(r);
  if (!c) return Response.json({ error: "Token no válido, revocado o vencido." }, { status: 401 });
  const g = await leerDatos(c.id);
  const p = plantilla(g.plantilla);
  const base = await readFile(join(process.cwd(), "public/plantillas", `${p.id}.docx`));
  const docx = await armarDocx(new Uint8Array(base), p, g.datos);
  await anotarDescarga(c.id, "docx", g.datos);
  return new Response(new Uint8Array(docx), {
    headers: { "content-type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "cache-control": "no-store" },
  });
}
