"use client";
// Nombre del documento junto a la marca, editable en el sitio como en Google Docs. Es el nombre con
// que se descargan el Word y el PDF. Si se deja vacío o igual al automático, vuelve a seguir al nombre.
import { nombreDocumentoAutomatico, type DatosCV } from "@/lib/cv/tipos";
import e from "./constructor-cv.module.css";

export function NombreDocumento({ cv, cambiar }: { cv: DatosCV; cambiar: (v: string) => void }) {
  const automatico = nombreDocumentoAutomatico(cv);
  const valor = cv.nombreDocumento || automatico;
  return (
    <input
      className={e.nombreDoc}
      value={valor}
      size={Math.min(Math.max(valor.length, 8), 44)}
      maxLength={120}
      spellCheck={false}
      aria-label="Nombre del documento"
      title="Nombre del documento: así se llamarán el Word y el PDF"
      onChange={(ev) => cambiar(ev.target.value === automatico ? "" : ev.target.value)}
      onBlur={(ev) => {
        if (!ev.target.value.trim()) cambiar("");
      }}
      onKeyDown={(ev) => {
        if (ev.key === "Enter" || ev.key === "Escape") ev.currentTarget.blur();
      }}
    />
  );
}
