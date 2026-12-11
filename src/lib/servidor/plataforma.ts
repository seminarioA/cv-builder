import "server-only";
// El equipo interno entra a Leaf con su cuenta de administrador de la plataforma de Los Andes
// Labs: se le pregunta a ella por la red interna. Si no responde, quedan las cuentas de Leaf.
const URL_PLATAFORMA = process.env.PLATAFORMA_URL ?? (process.env.NODE_ENV === "production" ? "http://app-main:3000" : "http://localhost:3210");

/** Si el correo y la contraseña son de un administrador de la plataforma. */
export async function administrador(correo: string, clave: string): Promise<boolean> {
  try {
    const r = await fetch(`${URL_PLATAFORMA}/api/interno/admin`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ correo, clave }),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(4000),
    });
    if (!r.ok) return false;
    return ((await r.json()) as { ok?: boolean }).ok === true;
  } catch {
    return false;
  }
}
