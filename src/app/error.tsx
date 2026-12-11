"use client";
// Lo que más rompe una pestaña abierta es publicar una versión nueva: se recarga sola una vez.
// Si el fallo se repite, se ofrece reintentar a mano.
import { useEffect } from "react";

const MARCA = "leaf-recarga";

export default function Error() {
  useEffect(() => {
    const antes = Number(sessionStorage.getItem(MARCA) ?? 0);
    if (Date.now() - antes < 60_000) return;
    sessionStorage.setItem(MARCA, String(Date.now()));
    location.reload();
  }, []);
  return (
    <main style={{ display: "grid", placeContent: "center", justifyItems: "center", gap: 16, minHeight: "100dvh", padding: 24, textAlign: "center" }}>
      <h2>No se pudo cargar</h2>
      <p>Puede que Leaf se haya actualizado mientras tenías la página abierta.</p>
      <button type="button" className="boton" onClick={() => location.reload()}>
        Recargar
      </button>
    </main>
  );
}
