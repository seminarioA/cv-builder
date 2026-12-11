#!/usr/bin/env node
// Leaf por consola. Uso:
//   pbpaste | node scripts/leaf.mjs entrar     guarda el token (se genera en Leaf → Acceso por consola)
//   node scripts/leaf.mjs ver [cv.json]        trae tu CV
//   node scripts/leaf.mjs guardar cv.json      sube los cambios
//   node scripts/leaf.mjs word [cv.docx]       descarga el Word
//   node scripts/leaf.mjs salir                borra el token de este equipo
import { chmodSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const BASE = process.env.LEAF_URL ?? "https://losandeslabs.com/leaf";
const CARPETA = process.env.LEAF_CONFIG ?? join(homedir(), ".config", "leaf");
const ARCHIVO = join(CARPETA, "token");

const fallar = (m) => {
  console.error(m);
  process.exit(1);
};

const token = () => {
  if (process.env.LEAF_TOKEN) return process.env.LEAF_TOKEN;
  try {
    return readFileSync(ARCHIVO, "utf8").trim();
  } catch {
    return fallar("Falta el token. Genéralo en Leaf y ejecuta: pbpaste | node scripts/leaf.mjs entrar");
  }
};

async function pedir(ruta, opciones = {}) {
  const r = await fetch(`${BASE}/api/cli/${ruta}`, { ...opciones, headers: { authorization: `Bearer ${token()}`, ...opciones.headers } });
  if (!r.ok) fallar((await r.json().catch(() => null))?.error ?? `Error ${r.status}`);
  return r;
}

const [orden, archivo] = process.argv.slice(2);
if (orden === "entrar") {
  const t = readFileSync(0, "utf8").trim();
  if (!t.startsWith("leaf_")) fallar("Eso no es un token de Leaf (empiezan con «leaf_»).");
  mkdirSync(CARPETA, { recursive: true });
  writeFileSync(ARCHIVO, t, { mode: 0o600 });
  chmodSync(ARCHIVO, 0o600);
  const { correo } = await (await pedir("cv")).json();
  console.log(`Conectado como ${correo}.`);
} else if (orden === "ver") {
  const json = JSON.stringify(await (await pedir("cv")).json(), null, 2);
  if (archivo) writeFileSync(archivo, json);
  else console.log(json);
} else if (orden === "guardar" && archivo) {
  await pedir("cv", { method: "PUT", headers: { "content-type": "application/json" }, body: readFileSync(archivo, "utf8") });
  console.log("Guardado. Recarga Leaf en el navegador antes de seguir editando allí.");
} else if (orden === "word") {
  const salida = archivo ?? "cv.docx";
  writeFileSync(salida, new Uint8Array(await (await pedir("word")).arrayBuffer()));
  console.log(salida);
} else if (orden === "salir") {
  rmSync(ARCHIVO, { force: true });
  console.log("Token borrado de este equipo. Para anularlo, revócalo en Leaf.");
} else fallar("Órdenes: entrar, ver [archivo], guardar archivo, word [archivo], salir");
