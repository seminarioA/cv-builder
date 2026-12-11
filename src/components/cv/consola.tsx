"use client";
// Sección «Acceso por consola»: generar y revocar tokens.
import { useEffect, useState } from "react";
import e from "./constructor-cv.module.css";

type Fila = { id: number; creado: string; usado: string | null; expira: string };

const dia = (iso: string) => new Date(iso).toLocaleDateString("es-PE", { day: "2-digit", month: "short", year: "numeric" });

const enviar = (cuerpo: object) =>
  fetch("/leaf/api/tokens", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(cuerpo) })
    .then((r) => r.json())
    .catch(() => ({ ok: false }));

export function Consola() {
  const [abierto, setAbierto] = useState(false);
  const [filas, setFilas] = useState<Fila[]>([]);
  const [token, setToken] = useState("");
  const [aviso, setAviso] = useState("");

  const leer = async () => {
    const r = await fetch("/leaf/api/tokens").catch(() => null);
    if (r?.ok) setFilas(await r.json());
  };
  useEffect(() => {
    if (abierto) void leer();
  }, [abierto]);

  return (
    <details className={e.seccion} onToggle={(ev) => setAbierto(ev.currentTarget.open)}>
      <summary>Acceso por consola</summary>
      <div className={e.contenidoSeccion}>
        <span className="pista">Un token permite leer y cambiar tu CV desde la terminal. Dura 90 días.</span>
        {token && (
          <>
            <code className={e.token}>{token}</code>
            <span className="pista">Cópialo ahora: no se vuelve a mostrar.</span>
            <button
              type="button"
              className="boton boton--secundario boton--chico"
              onClick={() => navigator.clipboard.writeText(token).then(() => setAviso("Copiado"), () => setAviso("Selecciónalo y cópialo a mano"))}
            >
              Copiar
            </button>
          </>
        )}
        <button
          type="button"
          className="boton boton--chico"
          onClick={async () => {
            const r = await enviar({});
            setToken(r.token ?? "");
            setAviso(r.token ? "" : "Ya tienes 5 tokens o no se pudo crear. Revoca alguno.");
            await leer();
          }}
        >
          Generar token
        </button>
        {aviso && <span className="pista" role="status">{aviso}</span>}
        <ul className={e.versiones}>
          {filas.map((f) => (
            <li key={f.id}>
              <div>
                <strong>Creado el {dia(f.creado)}</strong>
                <span>{f.usado ? `Usado el ${dia(f.usado)}` : "Sin usar"} · vence el {dia(f.expira)}</span>
              </div>
              <button
                type="button"
                className="boton-texto"
                onClick={async () => {
                  await enviar({ revocar: f.id });
                  setToken("");
                  await leer();
                }}
              >
                Revocar
              </button>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
