// CV de ejemplo para el home: una persona inventada, sin enlaces reales.
import { normalizarCV } from "./tipos";

export const CV_MUESTRA = normalizarCV({
  nombres: "María Elena",
  apellidos: "Pérez García",
  correo: "maria.perez@example.com",
  telefono: "+51 999 888 777",
  perfil: "Analista de operaciones con experiencia en reportes, procesos administrativos y coordinación de equipos. Me interesa ordenar la información para decidir mejor.",
  educacion: [
    { id: "m-edu", institucion: "Universidad del Pacífico Sur", titulo: "Administración de Empresas", ciudad: "Lima", pais: "Perú", inicio: "2018", fin: "2023", actual: false },
  ],
  habilidades: [
    {
      id: "m-tec",
      titulo: "Habilidades técnicas",
      activo: true,
      items: [
        { id: "m-h1", nombre: "Excel", nivel: "Avanzado", detalle: "tablas dinámicas, Power Query" },
        { id: "m-h2", nombre: "Gestión de proyectos", nivel: "Intermedio", detalle: "Scrum, Trello" },
      ],
    },
    {
      id: "m-ble",
      titulo: "Habilidades blandas",
      activo: true,
      items: [
        { id: "m-b1", nombre: "Comunicación Efectiva", nivel: "", detalle: "" },
        { id: "m-b2", nombre: "Trabajo en Equipo", nivel: "", detalle: "" },
      ],
    },
  ],
  experiencia: [
    {
      id: "m-exp1",
      empresa: "Empresa Ejemplo S.A.C.",
      ruc: "",
      cargo: "Analista de Operaciones",
      ciudad: "Lima",
      pais: "Perú",
      modalidad: "Híbrido",
      inicio: "2023-03",
      fin: "",
      actual: true,
      mostrarDuracion: true,
      logros: [
        "Reduje en 30% el tiempo de cierre mensual al automatizar los reportes de ventas.",
        "Coordiné a un equipo de 5 personas en tres sedes.",
        "Diseñé un tablero de indicadores que usa la gerencia cada semana.",
      ],
    },
    {
      id: "m-exp2",
      empresa: "Comercial Andina",
      ruc: "",
      cargo: "Asistente Administrativa",
      ciudad: "Lima",
      pais: "Perú",
      modalidad: "Presencial",
      inicio: "2021-06",
      fin: "2023-02",
      actual: false,
      mostrarDuracion: true,
      logros: ["Ordené el archivo contable de tres años y lo digitalicé.", "Atendí a proveedores y llevé el control de pagos del área."],
    },
  ],
});
