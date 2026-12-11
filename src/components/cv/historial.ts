"use client";
// Deshacer y rehacer los cambios del CV (botones ↶ ↷, ⌘Z y ⇧⌘Z).
import { useCallback, useEffect, useRef, useState } from "react";
import type { DatosCV } from "@/lib/cv/tipos";

const TOPE = 100;
const PAUSA = 600; // ms: lo que se escribe seguido es un solo paso
const ARRANQUE = 800; // ms: lo que se carga al abrir no se deshace

export function useHistorial(cv: DatosCV, setCv: (v: DatosCV) => void) {
  const atras = useRef<DatosCV[]>([]);
  const adelante = useRef<DatosCV[]>([]);
  const actual = useRef(cv);
  const ultimo = useRef(0);
  const abierto = useRef(0);
  const [, setVersion] = useState(0);

  useEffect(() => {
    abierto.current ||= Date.now();
    if (cv === actual.current) return;
    const ahora = Date.now();
    if (ahora - abierto.current > ARRANQUE) {
      if (ahora - ultimo.current > PAUSA || !atras.current.length) atras.current = [...atras.current, actual.current].slice(-TOPE);
      ultimo.current = ahora;
      adelante.current = [];
    }
    actual.current = cv;
    setVersion((v) => v + 1);
  }, [cv]);

  const mover = useCallback(
    (de: typeof atras, a: typeof atras) => {
      const v = de.current.pop();
      if (!v) return;
      a.current.push(actual.current);
      actual.current = v;
      ultimo.current = 0;
      setCv(v);
      setVersion((n) => n + 1);
    },
    [setCv],
  );
  const deshacer = useCallback(() => mover(atras, adelante), [mover]);
  const rehacer = useCallback(() => mover(adelante, atras), [mover]);

  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      if (!(ev.metaKey || ev.ctrlKey) || ev.altKey) return;
      const k = ev.key.toLowerCase();
      if (k !== "z" && k !== "y") return;
      ev.preventDefault();
      if (k === "y" || ev.shiftKey) rehacer();
      else deshacer();
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [deshacer, rehacer]);

  return { deshacer, rehacer, puedeDeshacer: atras.current.length > 0, puedeRehacer: adelante.current.length > 0 };
}
