// Datos de un CV (el perfil de una persona). Las plantillas solo deciden cómo se ven;
// todas leen esta misma forma.
import { MODALIDADES, type Modalidad } from "./lugares.ts";
import { esBlanda, leerHabilidad, NIVELES, type Habilidad } from "./habilidades.ts";
import { leerEmpresa } from "./fechas.ts";

export type Educacion = {
  id: string;
  institucion: string;
  titulo: string;
  ciudad: string;
  pais: string;
  inicio: string; // año, "2022"
  fin: string; // año, "" si no hay
  actual: boolean; // «Presente»
};

// Siempre son dos grupos, de título fijo; «activo» dice si el grupo sale en el CV.
export type GrupoHabilidades = { id: string; titulo: string; activo: boolean; items: Habilidad[] };

export function dosGrupos(grupos: { titulo: string; activo?: boolean; items: Habilidad[] }[]): GrupoHabilidades[] {
  return [
    { id: "tecnicas", titulo: "Habilidades técnicas", blandas: false },
    { id: "blandas", titulo: "Habilidades blandas", blandas: true },
  ].map(({ id, titulo, blandas }) => {
    // Los grupos de antes (con título libre) se reparten entre los dos.
    const suyos = grupos.filter((g) => esBlanda(g.titulo) === blandas);
    return { id, titulo, activo: suyos.every((g) => g.activo !== false), items: suyos.flatMap((g) => g.items) };
  });
}

export type Experiencia = {
  id: string;
  empresa: string;
  ruc: string; // opcional; en el CV sale «Empresa (RUC: …)»
  cargo: string;
  ciudad: string;
  pais: string;
  modalidad: Modalidad;
  inicio: string; // "2025-03"
  fin: string; // "2025-08", "" si no hay
  actual: boolean; // «Actualidad»
  mostrarDuracion: boolean; // «(6 meses)»
  logros: string[];
};

export type Publicacion = { id: string; titulo: string; enlace: string };

export type Titulos = {
  perfil: string;
  educacion: string;
  habilidades: string;
  experiencia: string;
  publicaciones: string;
};

export type DatosCV = {
  nombres: string;
  apellidos: string;
  enlaceNombre: string; // p. ej. LinkedIn; el nombre del documento enlaza aquí
  nombreDocumento: string; // nombre del archivo; vacío = el automático («CV - APELLIDOS NOMBRES»)
  correo: string;
  telefono: string;
  perfil: string;
  educacion: Educacion[];
  habilidades: GrupoHabilidades[];
  experiencia: Experiencia[];
  publicaciones: Publicacion[];
  titulos: Titulos;
};

export const TITULOS_POR_DEFECTO: Titulos = {
  perfil: "Perfil Profesional",
  educacion: "Educación",
  habilidades: "Habilidades",
  experiencia: "Experiencia",
  publicaciones: "Publicaciones",
};

// Nombre automático del documento: «CV - APELLIDOS NOMBRES», en mayúsculas (sin datos, solo «CV»).
export function nombreDocumentoAutomatico(cv: { nombres: string; apellidos: string }): string {
  const nombre = [cv.apellidos.trim(), cv.nombres.trim()].filter(Boolean).join(" ").toLocaleUpperCase("es");
  return nombre ? `CV - ${nombre}` : "CV";
}

// Nombre completo tal como sale en el CV y en el nombre del archivo.
export function nombreCompleto(cv: { nombres: string; apellidos: string }): string {
  return [cv.nombres.trim(), cv.apellidos.trim()].filter(Boolean).join(" ");
}

// El LinkedIn como se escribe en el CV: «linkedin.com/in/usuario». Cadena vacía si no es de LinkedIn.
export function linkedinCorto(enlace: string): string {
  const m = /^(?:https?:\/\/)?(?:[a-z]{2,3}\.)?linkedin\.com(\/in\/[^/?#\s]+)/i.exec(enlace.trim());
  if (!m) return "";
  let ruta = m[1];
  try {
    ruta = decodeURIComponent(ruta);
  } catch {}
  return `linkedin.com${ruta}`;
}

// Un celular peruano escrito sin código («958 919 335») sale con el +51.
export function conCodigo(telefono: string): string {
  const t = telefono.trim();
  return /^9\d{8}$/.test(t.replace(/[\s-]/g, "")) ? `+51 ${t}` : t;
}

// «María Elena Pérez García» → nombres «María Elena», apellidos
// «Pérez García». En español van dos apellidos al final; con dos palabras, una y una.
export function dividirNombre(completo: string): { nombres: string; apellidos: string } {
  const p = completo.trim().split(/\s+/).filter(Boolean);
  if (p.length <= 1) return { nombres: p[0] ?? "", apellidos: "" };
  const n = p.length === 2 ? 1 : p.length - 2;
  return { nombres: p.slice(0, n).join(" "), apellidos: p.slice(n).join(" ") };
}

export function nuevoId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export const CV_VACIO: DatosCV = {
  nombres: "",
  apellidos: "",
  enlaceNombre: "",
  nombreDocumento: "",
  correo: "",
  telefono: "",
  perfil: "",
  educacion: [],
  habilidades: dosGrupos([]),
  experiencia: [],
  publicaciones: [],
  titulos: TITULOS_POR_DEFECTO,
};

export const nuevaEducacion = (): Educacion => ({
  id: nuevoId(),
  institucion: "",
  titulo: "",
  ciudad: "",
  pais: "Perú",
  inicio: "",
  fin: "",
  actual: false,
});

export const nuevaExperiencia = (): Experiencia => ({
  id: nuevoId(),
  empresa: "",
  ruc: "",
  cargo: "",
  ciudad: "",
  pais: "Perú",
  modalidad: "",
  inicio: "",
  fin: "",
  actual: false,
  mostrarDuracion: true,
  logros: [],
});

// Lo guardado puede venir de una versión anterior: completa lo que falte.
export function normalizarCV(x: unknown): DatosCV {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
  const texto = (v: unknown) => (typeof v === "string" ? v : "");
  const si = (v: unknown, defecto = false) => (typeof v === "boolean" ? v : defecto);
  const lista = <T,>(v: unknown, f: (e: Record<string, unknown>) => T): T[] =>
    Array.isArray(v) ? v.filter((e) => e && typeof e === "object").map((e) => f(e as Record<string, unknown>)) : [];
  const textos = (v: unknown) => (Array.isArray(v) ? v.map(texto) : []);
  const año = (v: unknown) => (/^\d{4}$/.test(texto(v)) ? texto(v) : "");
  const mes = (v: unknown) => (/^\d{4}-\d{2}$/.test(texto(v)) ? texto(v) : "");
  const modalidad = (v: unknown): Modalidad => ((MODALIDADES as readonly string[]).includes(texto(v)) ? (texto(v) as Modalidad) : "");
  const titulos = (o.titulos && typeof o.titulos === "object" ? o.titulos : {}) as Record<string, unknown>;
  return {
    // Datos de antes de separar nombres y apellidos: el nombre completo se divide.
    ...(texto(o.nombres) || texto(o.apellidos) ? { nombres: texto(o.nombres), apellidos: texto(o.apellidos) } : dividirNombre(texto(o.nombre))),
    enlaceNombre: texto(o.enlaceNombre),
    nombreDocumento: texto(o.nombreDocumento).slice(0, 120),
    correo: texto(o.correo),
    telefono: conCodigo(texto(o.telefono)),
    perfil: texto(o.perfil),
    educacion: lista(o.educacion, (e) => ({
      id: texto(e.id) || nuevoId(),
      institucion: texto(e.institucion),
      titulo: texto(e.titulo),
      ciudad: texto(e.ciudad),
      pais: texto(e.pais),
      inicio: año(e.inicio),
      fin: año(e.fin),
      actual: si(e.actual),
    })),
    habilidades: dosGrupos(lista(o.habilidades, (e) => ({
      titulo: texto(e.titulo),
      activo: si(e.activo, true),
      items: Array.isArray(e.items)
        ? e.items.map((h): Habilidad => {
            if (typeof h === "string") return leerHabilidad(h, nuevoId());
            const r = (h && typeof h === "object" ? h : {}) as Record<string, unknown>;
            const nivel = texto(r.nivel);
            return {
              id: texto(r.id) || nuevoId(),
              nombre: texto(r.nombre),
              nivel: (NIVELES as readonly string[]).includes(nivel) ? nivel : "",
              detalle: texto(r.detalle),
            };
          })
        : [],
    }))),
    experiencia: lista(o.experiencia, (e) => ({
      id: texto(e.id) || nuevoId(),
      // Datos de antes de que el RUC tuviera su campo: «Empresa (RUC: …)» se separa.
      ...(texto(e.ruc) ? { empresa: texto(e.empresa), ruc: texto(e.ruc) } : leerEmpresa(texto(e.empresa))),
      cargo: texto(e.cargo),
      ciudad: texto(e.ciudad),
      pais: texto(e.pais),
      modalidad: modalidad(e.modalidad),
      inicio: mes(e.inicio),
      fin: mes(e.fin),
      actual: si(e.actual),
      mostrarDuracion: si(e.mostrarDuracion, true),
      logros: textos(e.logros),
    })),
    publicaciones: lista(o.publicaciones, (e) => ({ id: texto(e.id) || nuevoId(), titulo: texto(e.titulo), enlace: texto(e.enlace) })),
    titulos: {
      perfil: texto(titulos.perfil) || TITULOS_POR_DEFECTO.perfil,
      educacion: texto(titulos.educacion) || TITULOS_POR_DEFECTO.educacion,
      habilidades: texto(titulos.habilidades) || TITULOS_POR_DEFECTO.habilidades,
      experiencia: texto(titulos.experiencia) || TITULOS_POR_DEFECTO.experiencia,
      publicaciones: texto(titulos.publicaciones) || TITULOS_POR_DEFECTO.publicaciones,
    },
  };
}
