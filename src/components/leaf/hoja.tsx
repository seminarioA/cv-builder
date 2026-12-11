// La hoja de Leaf, dibujada solo con líneas (como los emblemas del sitio de Los Andes Labs).
const CONTORNO = "M60 8 C104 32 108 80 60 112 C12 80 16 32 60 8 Z";

export function Hoja({ tamano = 24, grosor = 5, nervios = true }: { tamano?: number; grosor?: number; nervios?: boolean }) {
  return (
    <svg width={tamano} height={tamano} viewBox="0 0 120 132" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth={grosor} strokeLinecap="round" strokeLinejoin="round">
      <path d={CONTORNO} />
      <path d="M60 26 L60 128" />
      {nervios && (
        <>
          <path d="M60 46 C70 44 77 39 81 33" />
          <path d="M60 46 C50 44 43 39 39 33" />
          <path d="M60 66 C73 64 84 58 90 49" />
          <path d="M60 66 C47 64 36 58 30 49" />
          <path d="M60 86 C71 85 80 80 86 73" />
          <path d="M60 86 C49 85 40 80 34 73" />
        </>
      )}
    </svg>
  );
}
