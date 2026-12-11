"use client";
// CV builder: los datos de la cuenta a la izquierda (editables, se guardan solos) y la vista
// previa de la plantilla a la derecha. Los datos son los mismos de «Mis datos».
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MarcaLeaf } from "@/components/leaf/marca";
import { VistaHarvard, type Desborde } from "./harvard";
import { Cargando } from "@/components/leaf/cargando";
import {
  EditorDatos,
  EditorEducacion,
  EditorExperiencia,
  EditorHabilidades,
  EditorPerfil,
  EditorPublicaciones,
  EditorTitulos,
  Pulso,
} from "./editores-cv";
import { armarDocx, nombreArchivo, PLANTILLAS, plantilla, type IdPlantilla } from "@/lib/cv/plantillas";
import type { DatosCV } from "@/lib/cv/tipos";
import { salir } from "@/app/acciones";
import { pedirDescarga } from "./servidor";
import { useBorrador } from "./borrador";
import { useAutoguardado } from "./autoguardado";
import { ClaudeConsola } from "./claude-consola";
import { NombreDocumento } from "./nombre-documento";
import { useHistorial } from "./historial";
import { Compartir } from "./compartir";
import { Consola } from "./consola";
import { Flecha } from "./flechas";
import { Historial } from "./versiones";
import { MAXIMO_SIN_CUENTA } from "@/lib/cv/cuota";
import e from "./constructor-cv.module.css";

const ANCHO_PAGINA = (612 * 4) / 3; // px

function Seccion({ titulo, abierta, children }: { titulo: string; abierta?: boolean; children: ReactNode }) {
  return (
    <details className={e.seccion} open={abierta}>
      <summary>{titulo}</summary>
      <div className={e.contenidoSeccion}>{children}</div>
    </details>
  );
}

export function ConstructorCV({
  cuenta,
  datos,
  plantillaInicial,
  restantes,
}: {
  cuenta: { nombre: string; correo: string } | null;
  restantes?: number;
  datos: DatosCV;
  plantillaInicial: string;
}) {
  const [cv, setCv] = useState<DatosCV>(datos);
  const [idPlantilla, setIdPlantilla] = useState<IdPlantilla>(plantilla(plantillaInicial).id);
  const [vista, setVista] = useState<"datos" | "vista">("datos");
  const [escala, setEscala] = useState(0.6);
  const [ocupado, setOcupado] = useState(false);
  // Al abrir, la hoja cae mientras las fuentes cargan y la vista previa corta sus líneas.
  const [abriendo, setAbriendo] = useState(true);
  const [aviso, setAviso] = useState("");
  // El CV es de una sola hoja: si el contenido no cabe, no se descarga (saldría en dos).
  const [desborde, setDesborde] = useState<Desborde>(null);
  const bloqueo = desborde ? "Tu CV no cabe en una hoja. Acorta el texto para descargarlo." : undefined;
  const marco = useRef<HTMLDivElement>(null);
  const estado = useAutoguardado(cv, { plantilla: idPlantilla }, cuenta && { correo: cuenta.correo, recuperar: setCv });
  useBorrador(cv, setCv, !cuenta);
  const historial = useHistorial(cv, setCv);
  const [quedan, setQuedan] = useState(restantes ?? 0);
  const agotado = !cuenta && quedan <= 0;

  // Sin cuenta, cada descarga gasta una de la cuota; el servidor lleva la cuenta.
  async function permitido(formato: "pdf" | "docx") {
    const r = await pedirDescarga(formato, cv).catch(() => null);
    // Con cuenta la descarga no se condiciona: si no se pudo anotar, igual se entrega.
    if (!r && cuenta) return true;
    if (!r) {
      setAviso("No se pudo descargar; revisa tu conexión.");
      return false;
    }
    if (!cuenta) setQuedan(r.quedan ?? 0);
    return r.ok;
  }

  useEffect(() => {
    const nodo = marco.current;
    if (!nodo) return;
    const ajustar = () => setEscala(Math.max(0.3, Math.min(1.25, (nodo.clientWidth - 48) / ANCHO_PAGINA)));
    ajustar();
    const ro = new ResizeObserver(ajustar);
    ro.observe(nodo);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let vivo = true;
    const minimo = new Promise((ok) => setTimeout(ok, 900));
    Promise.all([document.fonts?.ready, minimo]).then(() => vivo && setAbriendo(false));
    return () => {
      vivo = false;
    };
  }, []);

  const set = <K extends keyof DatosCV>(k: K, v: DatosCV[K]) => setCv((c) => ({ ...c, [k]: v }));
  const p = plantilla(idPlantilla);
  const editor = { cv, set };

  async function descargarWord() {
    setOcupado(true);
    setAviso("");
    // El archivo se arma al instante: la hoja alcanza a caer antes de entregarlo.
    await new Promise((ok) => setTimeout(ok, 900));
    try {
      const r = await fetch(p.base);
      if (!r.ok) throw new Error();
      const docx = await armarDocx(new Uint8Array(await r.arrayBuffer()), p, cv);
      if (!(await permitido("docx"))) return;
      const url = URL.createObjectURL(
        new Blob([docx as BlobPart], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = nombreArchivo(cv, "docx");
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setAviso("No se pudo generar el archivo de Word. Inténtalo de nuevo.");
    } finally {
      setOcupado(false);
    }
  }

  // Sin cuenta, el CV solo se imprime desde el botón (que descuenta la cuota), no con ⌘P.
  const app = useRef<HTMLDivElement>(null);
  async function descargarPdf() {
    if (!(await permitido("pdf"))) return;
    app.current?.removeAttribute("data-sin-impresion");
    // El nombre del PDF que propone el navegador sale del título de la página.
    const antes = document.title;
    document.title = nombreArchivo(cv, "pdf").replace(/\.pdf$/, "");
    window.print();
    document.title = antes;
    if (!cuenta) app.current?.setAttribute("data-sin-impresion", "");
  }

  return (
    <div ref={app} className={e.app} data-vista={vista} data-sin-impresion={cuenta ? undefined : ""}>
      {(abriendo || ocupado) && <Cargando sobre texto={ocupado ? "Armando tu Word…" : "Abriendo tu CV…"} />}
      <header className={e.barra}>
        <Link href="/" className={e.marca} aria-label="Leaf, de Los Andes Labs">
          <MarcaLeaf />
        </Link>
        <NombreDocumento cv={cv} cambiar={(v) => set("nombreDocumento", v)} />
        <div className={e.pestanas} role="tablist" aria-label="Mostrar">
          <button type="button" role="tab" aria-selected={vista === "datos"} onClick={() => setVista("datos")}>
            Datos
          </button>
          <button type="button" role="tab" aria-selected={vista === "vista"} onClick={() => setVista("vista")}>
            Vista previa
          </button>
        </div>
        <div className={e.acciones}>
          {cuenta && <ClaudeConsola />}
          {cuenta && <Pulso estado={estado} />}
          <button type="button" className="boton boton--secundario boton--chico" onClick={historial.deshacer} disabled={!historial.puedeDeshacer} aria-label="Deshacer" title="Deshacer (⌘Z)">
            <Flecha />
          </button>
          <button type="button" className="boton boton--secundario boton--chico" onClick={historial.rehacer} disabled={!historial.puedeRehacer} aria-label="Rehacer" title="Rehacer (⇧⌘Z)">
            <Flecha rehacer />
          </button>
          <Historial cv={cv} conCuenta={!!cuenta} restaurar={setCv} />
          {cuenta && <Compartir />}
          <button type="button" className="boton boton--secundario boton--chico" onClick={descargarPdf} disabled={!!desborde || agotado} title={bloqueo}>
            PDF
          </button>
          <button type="button" className="boton boton--chico" onClick={descargarWord} disabled={ocupado || !!desborde || agotado} title={bloqueo}>
            {ocupado ? "Generando…" : "Word (.docx)"}
          </button>
        </div>
      </header>

      <aside className={e.lateral} aria-label="Datos del CV">
        <div className={e.perfiles}>
          {cuenta ? (
            <>
          <div className={e.cuenta}>
            <div>
              {cuenta.nombre && <strong>{cuenta.nombre}</strong>}
              <span>{cuenta.correo}</span>
            </div>
            <form action={salir}>
              <button type="submit" className="boton-texto">
                Salir
              </button>
            </form>
          </div>
          <Link href="/mis-datos" className="boton boton--secundario boton--chico">
            Editar mis datos paso a paso
          </Link>
            </>
          ) : (
            <div className={e.cuota} role="status">
              <strong>{agotado ? "Usaste tus 10 descargas" : `Te quedan ${quedan} de ${MAXIMO_SIN_CUENTA} descargas`}</strong>
              <span>Estás sin cuenta: tu borrador queda en este navegador, y guardamos una copia de lo que descargas. Ingresa para descargas con mayor cuota.</span>
              <div>
                <Link href="/ingresar" className="boton boton--chico">
                  Ingresar
                </Link>
                <Link href="/registro" className="boton boton--secundario boton--chico">
                  Crear cuenta
                </Link>
              </div>
            </div>
          )}
          {desborde && (
            <p className={e.error} role="status">
              No cabe en una hoja: sobran unas {desborde.lineas} {desborde.lineas === 1 ? "línea" : "líneas"}. Acorta el perfil, los
              logros o las habilidades para poder descargarlo.
            </p>
          )}
          {aviso && (
            <p className={e.error} role="alert">
              {aviso}
            </p>
          )}
        </div>

        <Seccion titulo="Plantilla" abierta>
          <div className={e.plantillas}>
            {PLANTILLAS.map((x) => (
              <label key={x.id} className={e.plantilla} data-activa={x.id === idPlantilla}>
                <input type="radio" name="plantilla" checked={x.id === idPlantilla} onChange={() => setIdPlantilla(x.id)} />
                <strong>{x.nombre}</strong>
                <span>{x.descripcion}</span>
              </label>
            ))}
          </div>
        </Seccion>
        <Seccion titulo="Datos personales">
          <EditorDatos {...editor} />
        </Seccion>
        <Seccion titulo={cv.titulos.perfil || "Perfil"}>
          <EditorPerfil {...editor} />
        </Seccion>
        <Seccion titulo={cv.titulos.educacion || "Educación"}>
          <EditorEducacion {...editor} />
        </Seccion>
        <Seccion titulo={cv.titulos.habilidades || "Habilidades"}>
          <EditorHabilidades {...editor} />
        </Seccion>
        <Seccion titulo={cv.titulos.experiencia || "Experiencia"}>
          <EditorExperiencia {...editor} />
        </Seccion>
        <Seccion titulo={cv.titulos.publicaciones || "Publicaciones"}>
          <EditorPublicaciones {...editor} />
        </Seccion>
        {cuenta && <Consola />}
        <Seccion titulo="Títulos de las secciones">
          <EditorTitulos {...editor} />
        </Seccion>
      </aside>

      <main className={e.vista} ref={marco} aria-label="Vista previa del CV">
        <div className={e.paginas}>{p.id === "harvard" && <VistaHarvard cv={cv} escala={escala} alDesbordar={setDesborde} />}</div>
      </main>
    </div>
  );
}
