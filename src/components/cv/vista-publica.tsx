"use client";
// El CV compartido, a todo el ancho disponible y sin editar.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { DatosCV } from "@/lib/cv/tipos";
import { MarcaLeaf } from "@/components/leaf/marca";
import { VistaHarvard } from "./harvard";
import e from "./constructor-cv.module.css";

const ANCHO_PAGINA = 816; // 8,5 in a 96 ppp

export function VistaPublica({ cv }: { cv: DatosCV }) {
  const marco = useRef<HTMLElement>(null);
  const [escala, setEscala] = useState(0.6);
  useEffect(() => {
    const nodo = marco.current;
    if (!nodo) return;
    const ajustar = () => setEscala(Math.max(0.3, Math.min(1.25, (nodo.clientWidth - 32) / ANCHO_PAGINA)));
    ajustar();
    const ro = new ResizeObserver(ajustar);
    ro.observe(nodo);
    return () => ro.disconnect();
  }, []);
  return (
    <div className={e.publica}>
      <header className={e.barraPublica}>
        <Link href="/" className={e.marca} aria-label="Leaf, de Los Andes Labs">
          <MarcaLeaf />
        </Link>
        <Link href="/crear" className="boton boton--chico">
          Crea tu CV con Leaf
        </Link>
      </header>
      <main ref={marco} className={e.vistaPublica} aria-label="Currículum">
        <div className={e.paginas}>
          <VistaHarvard cv={cv} escala={escala} />
        </div>
      </main>
    </div>
  );
}
