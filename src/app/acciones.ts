"use server";
// Acciones del CV builder: cuenta (registro, ingreso y salida).
import { redirect } from "next/navigation";
import { cerrarSesionCuenta, ingresarCuenta, registrarCuenta } from "@/lib/servidor/cuentas-cv";
import { esperaPorIntentos, limpiarIntentos, registrarFallo } from "@/lib/servidor/limite";
import { errorCorreo } from "@/lib/validacion";

export type EstadoCuenta = { estado: "inicial" | "error"; mensaje?: string; correo?: string; nombres?: string; apellidos?: string };

const t = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
// Solo rutas internas del CV builder, para que «siguiente» no sirva para redirigir afuera.
// Son relativas a /leaf (el basePath lo agrega Next).
const destino = (f: FormData) => {
  const s = t(f, "siguiente");
  return /^\/[a-z-]*$/.test(s) ? s : "/";
};

export async function registrar(_e: EstadoCuenta, f: FormData): Promise<EstadoCuenta> {
  const correo = t(f, "correo");
  const nombres = t(f, "nombres");
  const apellidos = t(f, "apellidos");
  const clave = String(f.get("clave") ?? "");
  const volver = { correo, nombres, apellidos };
  if (!nombres) return { estado: "error", mensaje: "Escribe tus nombres.", ...volver };
  if (!apellidos) return { estado: "error", mensaje: "Escribe tus apellidos.", ...volver };
  const malCorreo = errorCorreo(correo);
  if (malCorreo) return { estado: "error", mensaje: malCorreo, ...volver };
  if (clave.length < 10 || clave.length > 200) return { estado: "error", mensaje: "La contraseña debe tener al menos 10 caracteres.", ...volver };
  const espera = await esperaPorIntentos("cv-registro", correo);
  if (espera) return { estado: "error", mensaje: `Demasiados intentos. Espera ${espera} min.`, ...volver };
  if (!(await registrarCuenta(correo, nombres, apellidos, clave))) {
    await registrarFallo("cv-registro", correo);
    return { estado: "error", mensaje: "Ese correo ya tiene una cuenta. Ingresa con tu contraseña.", ...volver };
  }
  redirect("/mis-datos");
}

export async function ingresar(_e: EstadoCuenta, f: FormData): Promise<EstadoCuenta> {
  const correo = t(f, "correo");
  const clave = String(f.get("clave") ?? "");
  if (!correo || !clave) return { estado: "error", mensaje: "Escribe tu correo y tu contraseña.", correo };
  const espera = await esperaPorIntentos("cv", correo);
  if (espera) return { estado: "error", mensaje: `Demasiados intentos. Espera ${espera} min e inténtalo de nuevo.`, correo };
  if (!(await ingresarCuenta(correo, clave))) {
    await registrarFallo("cv", correo);
    return { estado: "error", mensaje: "El correo o la contraseña no coinciden.", correo };
  }
  await limpiarIntentos("cv", correo);
  redirect(destino(f));
}

export async function salir() {
  await cerrarSesionCuenta();
  redirect("/ingresar");
}
