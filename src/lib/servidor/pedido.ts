import "server-only";

const MAX_BYTES = 200_000;

// Solo JSON: otro sitio no puede enviarlo con la sesión de la persona sin permiso (CORS).
export async function cuerpoJson<T>(r: Request): Promise<T | null> {
  if (!r.headers.get("content-type")?.startsWith("application/json")) return null;
  const texto = await r.text();
  if (texto.length > MAX_BYTES) return null;
  try {
    const x = JSON.parse(texto);
    return x && typeof x === "object" ? (x as T) : null;
  } catch {
    return null;
  }
}
