"use client";
// Indicador de que Claude (u otra consola) está conectado a la cuenta por token. Parpadea, igual que el
// pulso de guardado, mientras la consola escribe. La mascota es el ícono «Claude Code» de svgl
// (github.com/pheralb/svgl), sin modificar.
import { useEffect, useState } from "react";
import e from "./constructor-cv.module.css";

type Estado = "" | "conectada" | "escribiendo";

export function ClaudeConsola() {
  const [estado, setEstado] = useState<Estado>("");
  useEffect(() => {
    let fin: ReturnType<typeof setTimeout> | undefined;
    const alEvento = (ev: Event) => {
      const d = (ev as CustomEvent<Estado>).detail;
      clearTimeout(fin);
      setEstado(d);
      // Si la consola deja de escribir, vuelve a «conectada» a los 2,5 s.
      if (d === "escribiendo") fin = setTimeout(() => setEstado("conectada"), 2500);
    };
    window.addEventListener("leaf-consola", alEvento);
    return () => {
      window.removeEventListener("leaf-consola", alEvento);
      clearTimeout(fin);
    };
  }, []);
  if (!estado) return null;
  const texto = estado === "escribiendo" ? "Claude está escribiendo por consola" : "Claude conectado por consola";
  return (
    <span className={e.claude} data-estado={estado} role="img" aria-label={texto} title={texto}>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">
        <path
          clipRule="evenodd"
          d="M20.998 10.949H24v3.102h-3v3.028h-1.487V20H18v-2.921h-1.487V20H15v-2.921H9V20H7.488v-2.921H6V20H4.487v-2.921H3V14.05H0V10.95h3V5h17.998v5.949zM6 10.949h1.488V8.102H6v2.847zm10.51 0H18V8.102h-1.49v2.847z"
          fill="#D97757"
          fillRule="evenodd"
        />
      </svg>
    </span>
  );
}
