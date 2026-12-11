"use client";
import { useEffect, useRef } from "react";
import { Hoja } from "./hoja";
import { paso, type Cuerpo } from "./caida";
import { CURVA_PROPIA, trazos } from "./forma";

const SUELO = 150; // px que cae desde donde se suelta hasta quedar sobre la línea
const DT = 1 / 240; // paso fijo: la física no depende de los cuadros por segundo
const REPOSO = 0.6; // s en el suelo antes de soltar otra hoja

const soltar = (lado: number): Cuerpo => ({ x: 0, y: 0, angulo: 0.9 * lado, vx: 0, vy: 0, giro: 0, curva: 0, vcurva: 0 });

/** Pantalla de carga de Leaf: una hoja que cae y se mece según la física (caida.ts). */
export function Cargando({ texto = "Cargando…", sobre }: { texto?: string; sobre?: boolean }) {
  const hoja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = hoja.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let lado = 1;
    let c = soltar(lado);
    let quieta = 0;
    let antes = performance.now();
    let pendiente = 0;
    let id = 0;
    const piezas = el.querySelectorAll("path");
    const cuadro = (ahora: number) => {
      pendiente += Math.min((ahora - antes) / 1000, 0.1);
      antes = ahora;
      for (; pendiente >= DT; pendiente -= DT) {
        if (c.y < SUELO) c = paso(c, DT);
        else {
          // Ya tocó el suelo: se asienta de plano y, tras un momento, cae otra hacia el otro lado.
          // La flexión se sigue calculando: al posarse, la hoja rebota hasta quedar en su forma.
          const f = paso({ ...c, vx: 0, vy: 0, giro: 0 }, DT);
          c = { ...c, y: SUELO, angulo: c.angulo * (1 - 12 * DT), curva: f.curva, vcurva: f.vcurva };
          quieta += DT;
          if (quieta > REPOSO) {
            lado = -lado;
            c = soltar(lado);
            quieta = 0;
          }
        }
      }
      // En reposo angular 0 la hoja va tendida: el dibujo (ya inclinado 45°) se gira otros 45°.
      el.style.transform = `translate(${c.x.toFixed(2)}px, ${c.y.toFixed(2)}px) rotate(${(Math.PI / 4 + c.angulo).toFixed(4)}rad)`;
      // El aire empuja contra el avance: positivo dobla la punta hacia atrás de la caída.
      trazos(CURVA_PROPIA - c.curva).forEach((d, i) => piezas[i]?.setAttribute("d", d));
      id = requestAnimationFrame(cuadro);
    };
    id = requestAnimationFrame(cuadro);
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div className={sobre ? "cargando cargando--sobre" : "cargando"} role="status">
      <div className="cargando__aire" aria-hidden="true">
        <div className="cargando__hoja" ref={hoja}>
          <Hoja tamano={72} />
        </div>
        <span className="cargando__suelo" />
      </div>
      <p>{texto}</p>
    </div>
  );
}
