"use client";
// Botón «Compartir» de la barra: enlace público de solo lectura para que cualquiera vea el CV.
import { useEffect, useRef, useState } from "react";
import e from "./constructor-cv.module.css";

type Estado = { activo: boolean; token: string | null };

const pedir = (accion?: string): Promise<Estado | null> =>
  (accion
    ? fetch("/leaf/api/compartir", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ accion }) })
    : fetch("/leaf/api/compartir")
  )
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);

export function Compartir() {
  const [abierto, setAbierto] = useState(false);
  const [estado, setEstado] = useState<Estado | null>(null);
  const [aviso, setAviso] = useState("");
  const caja = useRef<HTMLDivElement>(null);
  const url = estado?.activo && estado.token ? `${location.origin}/leaf/cv/${estado.token}` : "";

  useEffect(() => {
    if (!abierto) return;
    void pedir().then(setEstado);
    const tecla = (ev: KeyboardEvent) => ev.key === "Escape" && setAbierto(false);
    const fuera = (ev: PointerEvent) => !caja.current?.contains(ev.target as Node) && setAbierto(false);
    window.addEventListener("keydown", tecla);
    window.addEventListener("pointerdown", fuera);
    return () => {
      window.removeEventListener("keydown", tecla);
      window.removeEventListener("pointerdown", fuera);
    };
  }, [abierto]);

  const cambiar = async (accion: string) => {
    setAviso("");
    const r = await pedir(accion);
    if (r) setEstado(r);
    else setAviso("No se pudo cambiar. Intenta de nuevo.");
  };

  return (
    <div ref={caja}>
      <button type="button" className="boton boton--secundario boton--chico" onClick={() => setAbierto((v) => !v)} aria-expanded={abierto} aria-label="Compartir" title="Compartir">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
        </svg>
      </button>
      {abierto && (
        <div className={e.panelHistorial} role="dialog" aria-label="Compartir tu CV">
          <div className={e.cabeceraElemento}>
            <strong>Compartir tu CV</strong>
            <button
              type="button"
              role="switch"
              aria-checked={!!estado?.activo}
              aria-label="Enlace público"
              className={e.pildora}
              disabled={!estado}
              onClick={() => cambiar(estado?.activo ? "desactivar" : "activar")}
            />
          </div>
          {url ? (
            <div className={e.compartido}>
              <input readOnly value={url} aria-label="Enlace público" onFocus={(ev) => ev.currentTarget.select()} />
              <div className={e.compartidoBotones}>
                <button
                  type="button"
                  className="boton boton--chico"
                  onClick={() => navigator.clipboard.writeText(url).then(() => setAviso("Enlace copiado"), () => setAviso("Selecciónalo y cópialo a mano"))}
                >
                  Copiar enlace
                </button>
                {typeof navigator !== "undefined" && "share" in navigator && (
                  <button type="button" className="boton boton--secundario boton--chico" onClick={() => navigator.share({ title: "Mi CV", url }).catch(() => {})}>
                    Enviar…
                  </button>
                )}
                <a className="boton boton--secundario boton--chico" href={url} target="_blank" rel="noreferrer">
                  Ver
                </a>
              </div>
              <span className="pista">Cualquiera con este enlace verá tu CV completo, con correo y teléfono, y siempre la última versión. Solo puede mirarlo.</span>
              <button type="button" className="boton-texto" onClick={() => cambiar("renovar")}>
                Generar un enlace nuevo (el anterior deja de funcionar)
              </button>
            </div>
          ) : (
            <p className="pista">{estado ? "Apagado: nadie puede ver tu CV con un enlace." : "Cargando…"}</p>
          )}
          {aviso && (
            <span className="pista" role="status">
              {aviso}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
