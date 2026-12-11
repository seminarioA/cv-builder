"use client";
// Sin cuenta, el CV se guarda en este navegador. Al crear la cuenta o ingresar, si todavía está
// vacía, el borrador pasa a ella.
import { useEffect, useState } from "react";
import { normalizarCV, type DatosCV } from "@/lib/cv/tipos";

const CLAVE = "leaf-borrador";
const vacio = (cv: DatosCV) => !(cv.perfil || cv.educacion.length || cv.experiencia.length || cv.publicaciones.length || cv.habilidades.some((g) => g.items.length));

export function useBorrador(cv: DatosCV, setCv: (v: DatosCV) => void, anonimo: boolean) {
  const [leido, setLeido] = useState(false);
  useEffect(() => {
    try {
      const guardado = localStorage.getItem(CLAVE);
      if (guardado && (anonimo || vacio(cv))) {
        const borrador = normalizarCV(JSON.parse(guardado));
        setCv(anonimo ? borrador : { ...borrador, correo: borrador.correo || cv.correo });
        if (!anonimo) localStorage.removeItem(CLAVE);
      }
    } catch {}
    setLeido(true);
    // Solo al abrir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!anonimo || !leido) return;
    try {
      localStorage.setItem(CLAVE, JSON.stringify(cv));
    } catch {}
  }, [cv, anonimo, leido]);
}
