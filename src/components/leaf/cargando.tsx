import { Hoja } from "./hoja";

/** Pantalla de carga de Leaf: una hoja que cae meciéndose. */
export function Cargando({ texto = "Cargando…", sobre }: { texto?: string; sobre?: boolean }) {
  return (
    <div className={sobre ? "cargando cargando--sobre" : "cargando"} role="status">
      <div className="cargando__aire" aria-hidden="true">
        <div className="cargando__caida">
          <div className="cargando__vaiven">
            <Hoja tamano={72} grosor={3.5} />
          </div>
        </div>
        <span className="cargando__suelo" />
      </div>
      <p>{texto}</p>
    </div>
  );
}
