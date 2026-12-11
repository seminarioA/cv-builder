import "server-only";
// El equipo interno entra a Leaf con su cuenta de administrador de la plataforma de Los Andes
// Labs: se le pregunta a ella por la red interna. Si no responde, quedan las cuentas de Leaf.
const URL_PLATAFORMA = process.env.PLATAFORMA_URL ?? (process.env.NODE_ENV === "production" ? "http://app-main:3000" : "http://localhost:3210");

/** El nombre del administrador si el correo y la contraseña son suyos; null en cualquier otro caso. */
export async function administrador(correo: string, clave: string): Promise<string | null> {
  try {
    const r = await fetch(`${URL_PLATAFORMA}/api/interno/admin`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ correo, clave }),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(4000),
    });
    if (!r.ok) return null;
    const d = (await r.json()) as { ok?: boolean; nombre?: string };
    return d.ok === true ? (d.nombre ?? "") : null;
  } catch {
    return null;
  }
}
