// Historial de cambios del CV: qué sección cambió y cuándo se junta con el cambio anterior.
import type { DatosCV } from "./tipos";

export const TOPE_HISTORIAL = 100;
export const JUNTAR_MS = 60_000; // seguir en la misma sección dentro de un minuto es el mismo cambio

export type Version = { que: string; cuando: string; datos: DatosCV };

const SECCIONES: [string, (keyof DatosCV)[]][] = [
  ["Datos personales", ["nombres", "apellidos", "enlaceNombre", "correo", "telefono"]],
  ["Perfil", ["perfil"]],
  ["Educación", ["educacion"]],
  ["Habilidades", ["habilidades"]],
  ["Experiencia", ["experiencia"]],
  ["Publicaciones", ["publicaciones"]],
  ["Títulos", ["titulos"]],
];

/** Las secciones que difieren; cadena vacía si no cambió nada. */
export function queCambio(antes: DatosCV, despues: DatosCV): string {
  return SECCIONES.filter(([, campos]) => campos.some((c) => JSON.stringify(antes[c]) !== JSON.stringify(despues[c])))
    .map(([nombre]) => nombre)
    .join(", ");
}
