// El logo de Leaf: una hoja maciza que la nervadura parte en cuatro piezas.
const PIEZAS = [
  "M46 7 C29 17 15 31 11 50 C23 52 36 58 46 68 Z",
  "M54 7 C71 17 85 31 89 50 C77 52 64 58 54 68 Z",
  "M10 60 C11 82 25 97 46 101 L46 78 C36 69 23 62 10 60 Z",
  "M90 60 C89 82 75 97 54 101 L54 78 C64 69 77 62 90 60 Z",
];

export function Hoja({ tamano = 24 }: { tamano?: number }) {
  return (
    <svg width={tamano} height={tamano} viewBox="0 11 100 100" aria-hidden="true" focusable="false" fill="currentColor" stroke="currentColor" strokeWidth={3} strokeLinejoin="round">
      <g transform="rotate(45 50 61)">
      {PIEZAS.map((d) => (
        <path key={d} d={d} />
      ))}
      <path d="M50 102 L50 116" fill="none" strokeWidth={8} strokeLinecap="round" />
      </g>
    </svg>
  );
}
