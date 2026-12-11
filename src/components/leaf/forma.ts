// La forma del logo y su curvatura. La nervadura se trata como una varilla bajo un momento
// flector constante (su peso, o el aire cuando cae): la curvatura es la misma en toda ella y
// el desplazamiento es una parábola. El término lineal solo reorienta la hoja para que quepa.
const BASE = 116; // «y» del extremo del tallo
const LARGO = 109; // del tallo a la punta
const flecha = (y: number) => {
  const s = Math.min(1, Math.max(0, (BASE - y) / LARGO));
  return s * s - 0.8 * s;
};

const PIEZAS = [
  "M46 7 C29 17 15 31 11 50 C23 52 36 58 46 68 C46 54 46 21 46 7 Z",
  "M54 7 C71 17 85 31 89 50 C77 52 64 58 54 68 C54 54 54 21 54 7 Z",
  "M10 60 C11 82 25 97 46 101 C46 93 46 86 46 78 C36 69 23 62 10 60 Z",
  "M90 60 C89 82 75 97 54 101 C54 93 54 86 54 78 C64 69 77 62 90 60 Z",
];
const TALLO = "M50 102 C50 107 50 111 50 116";

/** Curvatura en reposo: la flecha del arco es la cuarta parte, en unidades del dibujo. */
export const CURVA_PROPIA = 34;

function doblar(d: string, curva: number): string {
  return d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${(Number(x) + curva * flecha(Number(y))).toFixed(2)} ${y}`);
}

/** Los trazos del logo doblados: las cuatro piezas y, al final, el tallo. */
export function trazos(curva = CURVA_PROPIA): string[] {
  return [...PIEZAS, TALLO].map((d) => doblar(d, curva));
}
