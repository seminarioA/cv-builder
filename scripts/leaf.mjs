#!/usr/bin/env node
// Leaf por consola. Uso:
//   pbpaste | node scripts/leaf.mjs entrar     guarda el token (se genera en Leaf → Acceso por consola)
//   node scripts/leaf.mjs ver [cv.json]        trae tu CV
//   node scripts/leaf.mjs guardar cv.json      sube los cambios
//   node scripts/leaf.mjs escribir cv.json     lo escribe EN VIVO: la pestaña abierta lo muestra letra a letra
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

// ---- Escritura en vivo ----------------------------------------------------------------------
// Va del CV actual al deseado en pasos pequeños (letra a letra los textos cortos, palabra a palabra
// los largos). Cada paso se guarda y la pestaña abierta lo muestra al instante.
const INSTANTE = new Set(["id", "inicio", "fin", "pais", "modalidad", "nivel", "plantilla"]);
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

function esqueleto(t) {
  if (Array.isArray(t)) return [];
  if (t && typeof t === "object") return Object.fromEntries(Object.entries(t).map(([k, v]) => [k, k === "id" ? v : esqueleto(v)]));
  return typeof t === "string" ? "" : typeof t === "boolean" ? false : typeof t === "number" ? 0 : t;
}

function* texto(obj, k, nombre, tv) {
  const cur = obj[k] ?? "";
  if (cur === tv) return;
  if (INSTANTE.has(nombre)) {
    obj[k] = tv;
    yield 150;
    return;
  }
  let acc = tv.startsWith(cur) ? cur : "";
  if (acc !== cur) {
    obj[k] = "";
    yield 80;
  }
  const largo = tv.length > 40;
  const resto = tv.slice(acc.length);
  for (const u of largo ? (resto.match(/\S+\s*|\s+/g) ?? []) : [...resto]) {
    acc += u;
    obj[k] = acc;
    yield largo ? 90 : 40;
  }
}

function* lista(cur, tgt, nombre) {
  if (tgt.every((x) => typeof x === "string")) {
    for (let i = 0; i < tgt.length; i++) {
      if (i >= cur.length) cur.push("");
      yield* texto(cur, i, nombre, tgt[i]);
    }
    if (cur.length > tgt.length) {
      cur.length = tgt.length;
      yield 120;
    }
    return;
  }
  for (let i = cur.length - 1; i >= 0; i--)
    if (!tgt.some((t) => t.id === cur[i].id)) {
      cur.splice(i, 1);
      yield 200;
    }
  for (const t of tgt) {
    let c = cur.find((x) => x.id === t.id);
    if (!c) {
      c = esqueleto(t);
      cur.push(c);
      yield 300;
    }
    yield* objeto(c, t);
  }
  const orden = tgt.map((t) => t.id);
  if (cur.some((c, i) => c.id !== orden[i])) {
    cur.sort((a, b) => orden.indexOf(a.id) - orden.indexOf(b.id));
    yield 200;
  }
}

function* objeto(cur, tgt) {
  for (const [k, tv] of Object.entries(tgt)) {
    if (typeof tv === "string") yield* texto(cur, k, k, tv);
    else if (Array.isArray(tv)) yield* lista((cur[k] = Array.isArray(cur[k]) ? cur[k] : []), tv, k);
    else if (tv && typeof tv === "object") yield* objeto((cur[k] ??= {}), tv);
    else if (cur[k] !== tv) {
      cur[k] = tv;
      yield 120;
    }
  }
}

async function escribirEnVivo(ruta) {
  const j = JSON.parse(readFileSync(ruta, "utf8"));
  const meta = (await (await pedir("cv")).json()).datos;
  const trabajo = structuredClone(meta);
  const objetivo = j.datos ?? j;
  const subir = (d) => pedir("cv", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ datos: d }) });
  let n = 0;
  for (const espera of objeto(trabajo, objetivo)) {
    await subir(trabajo);
    n++;
    await dormir(espera);
  }
  await subir(objetivo);
  console.log(`Escrito en ${n} pasos.`);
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
} else if (orden === "escribir" && archivo) {
  await escribirEnVivo(archivo);
} else if (orden === "word") {
  const salida = archivo ?? "cv.docx";
  writeFileSync(salida, new Uint8Array(await (await pedir("word")).arrayBuffer()));
  console.log(salida);
} else if (orden === "salir") {
  rmSync(ARCHIVO, { force: true });
  console.log("Token borrado de este equipo. Para anularlo, revócalo en Leaf.");
} else fallar("Órdenes: entrar, ver [archivo], guardar archivo, escribir archivo, word [archivo], salir");
