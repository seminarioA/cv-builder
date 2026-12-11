"use client";
// La hoja de ejemplo del home: el mismo renderizado que el editor, a escala.
import { useEffect, useRef, useState } from "react";
import { VistaHarvard } from "@/components/cv/harvard";
import { CV_MUESTRA } from "@/lib/cv/muestra";
import e from "./inicio.module.css";

const ANCHO_PAGINA = (612 * 4) / 3; // px

export function MuestraCV() {
  const caja = useRef<HTMLDivElement>(null);
  const [escala, setEscala] = useState(0.6);
  useEffect(() => {
    const nodo = caja.current;
    if (!nodo) return;
    const ajustar = () => setEscala(Math.max(0.3, Math.min(1, nodo.clientWidth / ANCHO_PAGINA)));
    ajustar();
    const ro = new ResizeObserver(ajustar);
    ro.observe(nodo);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={caja} className={e.muestra} role="img" aria-label="Ejemplo de CV en formato Harvard">
      <VistaHarvard cv={CV_MUESTRA} escala={escala} />
    </div>
  );
}
