"use client";
// Botón «Historial» de la barra: los últimos 100 cambios, cada uno con «Restaurar».
import { useEffect, useRef, useState } from "react";
import { JUNTAR_MS, queCambio, TOPE_HISTORIAL, type Version } from "@/lib/cv/cambios";
import { normalizarCV, type DatosCV } from "@/lib/cv/tipos";
import e from "./constructor-cv.module.css";

const CLAVE = "leaf-historial";

const leerLocal = (): Version[] => {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) ?? "[]");
  } catch {
    return [];
  }
};

const hora = (iso: string) =>
  new Date(iso).toLocaleString("es-PE", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

export function Historial({ cv, conCuenta, restaurar }: { cv: DatosCV; conCuenta: boolean; restaurar: (v: DatosCV) => void }) {
  const [abierto, setAbierto] = useState(false);
  const [versiones, setVersiones] = useState<Version[] | null>(null);
  const anterior = useRef(cv);
  const arranque = useRef(0);

  // Sin cuenta el historial se arma aquí; con cuenta lo arma el servidor al guardar.
  useEffect(() => {
    arranque.current ||= Date.now();
    if (conCuenta) return;
    // Lo que se carga al abrir (el borrador) no es un cambio.
    if (Date.now() - arranque.current < 800) {
      anterior.current = cv;
      return;
    }
    const t = setTimeout(() => {
      const que = queCambio(anterior.current, cv);
      if (!que) return;
      const lista = leerLocal();
      const nueva = { que, cuando: new Date().toISOString(), datos: cv };
      if (!lista.length) lista.push({ que: "Versión inicial", cuando: nueva.cuando, datos: anterior.current });
      else if (lista[0].que === que && Date.now() - new Date(lista[0].cuando).getTime() < JUNTAR_MS) lista.shift();
      anterior.current = cv;
      try {
        localStorage.setItem(CLAVE, JSON.stringify([nueva, ...lista].slice(0, TOPE_HISTORIAL)));
      } catch {}
      if (abierto) setVersiones(leerLocal());
    }, 700);
    return () => clearTimeout(t);
  }, [cv, conCuenta, abierto]);

  // Al abrir la sección (y tras cada cambio, con ella abierta) se vuelve a leer.
  useEffect(() => {
    if (!abierto) return;
    if (!conCuenta) {
      setVersiones(leerLocal());
      return;
    }
    const t = setTimeout(async () => {
      const r = await fetch("/leaf/api/historial").catch(() => null);
      if (r?.ok) setVersiones(await r.json());
    }, 1200);
    return () => clearTimeout(t);
  }, [abierto, cv, conCuenta]);

  const caja = useRef<HTMLDivElement>(null);
  // El panel se cierra con Escape o al pulsar fuera.
  useEffect(() => {
    if (!abierto) return;
    const tecla = (ev: KeyboardEvent) => ev.key === "Escape" && setAbierto(false);
    const fuera = (ev: PointerEvent) => !caja.current?.contains(ev.target as Node) && setAbierto(false);
    window.addEventListener("keydown", tecla);
    window.addEventListener("pointerdown", fuera);
    return () => {
      window.removeEventListener("keydown", tecla);
      window.removeEventListener("pointerdown", fuera);
    };
  }, [abierto]);

  return (
    <div ref={caja}>
      <button
        type="button"
        className="boton boton--secundario boton--chico"
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        aria-label="Historial"
        title="Historial"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5M12 7v5l3 2" />
        </svg>
      </button>
      {abierto && (
        <div className={e.panelHistorial} role="dialog" aria-label="Historial de cambios">
          <strong>Historial</strong>
          {versiones === null && <p className="pista">Cargando…</p>}
          {versiones?.length === 0 && <p className="pista">Aún no hay cambios.</p>}
          <ul className={e.versiones}>
            {versiones?.map((v, i) => (
              <li key={`${v.cuando}-${i}`}>
                <div>
                  <strong>{v.que}</strong>
                  <span>{hora(v.cuando)}</span>
                </div>
                <button type="button" className="boton-texto" onClick={() => restaurar(normalizarCV(v.datos))}>
                  Restaurar
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
