// El logo de Leaf: una hoja maciza que la nervadura parte en cuatro piezas, curvada como cede
// una hoja de verdad (forma.ts) e inclinada 45°.
import { trazos } from "./forma";

export function Hoja({ tamano = 24 }: { tamano?: number }) {
  const t = trazos();
  return (
    <svg width={tamano} height={tamano} viewBox="0 11 100 100" aria-hidden="true" focusable="false" fill="currentColor" stroke="currentColor" strokeWidth={3} strokeLinejoin="round">
      <g transform="rotate(45 50 61)">
        {t.map((d, i) => (
          <path key={i} d={d} {...(i === t.length - 1 ? { fill: "none", strokeWidth: 8, strokeLinecap: "round" as const } : {})} />
        ))}
      </g>
    </svg>
  );
}
