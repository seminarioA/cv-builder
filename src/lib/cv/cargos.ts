// Cargos sugeridos en el campo «Cargo» de Experiencia, con énfasis en tecnología y producto.
// Al escribir, el navegador filtra la lista; si el cargo no está, se escribe completo.
const con = (base: string, extras: string[]) => extras.map((x) => `${base} ${x}`);

export const CARGOS: string[] = [
  // Desarrollo
  ...con("Desarrollador", ["de Software", "Web", "Frontend", "Backend", "Full Stack", "Móvil", "Android", "iOS", "de Videojuegos", "de APIs", "Python", "Java", "JavaScript", ".NET", "PHP", "Blockchain", "de Sistemas Embebidos"]),
  ...con("Ingeniero", ["de Software", "de Sistemas", "de Inteligencia Artificial", "de Machine Learning", "de Datos", "de DevOps", "de Cloud", "de Plataforma", "de Confiabilidad (SRE)", "de Ciberseguridad", "de Redes", "de QA", "de Automatización", "de Soluciones", "de Integración", "de Infraestructura", "de Visión por Computadora", "de Prompts", "de Hardware", "de Soporte"]),
  ...con("Arquitecto", ["de Software", "de Soluciones", "Cloud", "de Datos", "de Seguridad", "Empresarial"]),
  "Líder Técnico", "Tech Lead", "Engineering Manager", "Scrum Master", "Agile Coach", "Release Manager",
  // Datos e IA
  "Científico de Datos", "Analista de Datos", "Analista de Business Intelligence", "Desarrollador de BI", "Analytics Engineer", "Analista de Producto",
  "Investigador en Inteligencia Artificial", "MLOps Engineer", "Administrador de Bases de Datos", "Especialista en Gobierno de Datos", "Data Steward", "Estadístico",
  // Operación de TI y seguridad
  "Administrador de Sistemas", "Administrador de Redes", "Analista de Sistemas", "Analista Programador", "Analista Funcional", "Analista de Soporte TI", "Técnico de Soporte",
  "Especialista en Mesa de Ayuda", "Analista de Seguridad de la Información", "Analista SOC", "Pentester", "Auditor de Sistemas", "Consultor de TI", "Consultor SAP", "Consultor ERP",
  "Analista QA", "Tester de Software",
  // Producto y diseño
  "Product Manager", "Associate Product Manager", "Senior Product Manager", "Product Owner", "Head of Product", "Product Marketing Manager", "Project Manager", "Program Manager",
  "Jefe de Proyectos", "Coordinador de Proyectos", "Analista PMO", "Business Analyst", "Diseñador UX", "Diseñador UI", "Diseñador de Producto", "UX Researcher", "UX Writer",
  "Diseñador Gráfico", "Diseñador Web", "Motion Designer", "Director de Arte",
  // Growth, marketing y contenido
  "Growth Manager", "Growth Hacker", "Analista de Growth", "Performance Marketing Manager", "Especialista en Marketing Digital", "Analista de Marketing", "Jefe de Marketing", "Gerente de Marketing",
  "Especialista SEO", "Especialista SEM", "Especialista en CRM", "Email Marketing Specialist", "Community Manager", "Social Media Manager", "Content Manager", "Redactor Creativo",
  "Brand Manager", "Trade Marketing Specialist", "Analista de Investigación de Mercados", "Editor Audiovisual",
  // Ventas y clientes
  "Ejecutivo Comercial", "Ejecutivo de Ventas", "Sales Development Representative", "Account Executive", "Account Manager", "Key Account Manager", "Preventa Técnica", "Jefe Comercial",
  "Gerente Comercial", "Business Development Manager", "Customer Success Manager", "Analista de Experiencia del Cliente", "Asesor de Atención al Cliente", "Analista de Ecommerce", "Jefe de Ecommerce",
  // Finanzas y contabilidad
  "Contador", "Asistente Contable", "Analista Contable", "Jefe de Contabilidad", "Auditor Interno", "Auditor Externo", "Analista Financiero", "Analista de Planeamiento Financiero (FP&A)",
  "Analista de Tesorería", "Analista de Créditos y Cobranzas", "Analista de Costos", "Analista de Presupuestos", "Analista de Riesgos", "Analista de Inversiones", "Especialista Tributario",
  "Controller", "Jefe de Finanzas", "Gerente de Administración y Finanzas",
  // Operaciones, personas, legal y dirección
  "Analista de Operaciones", "Jefe de Operaciones", "Analista de Procesos", "Analista de Logística", "Analista de Compras", "Supply Chain Analyst",
  "Analista de Recursos Humanos", "Reclutador IT", "Talent Acquisition Specialist", "People Partner", "Analista de Compensaciones", "Abogado", "Asistente Legal",
  "Asistente Administrativo", "Consultor", "Docente", "Instructor", "Asistente de Investigación", "Practicante Preprofesional", "Practicante Profesional", "Freelance",
  "Desarrollador Go", "Desarrollador Low-Code", "Ingeniero de Telecomunicaciones", "Ingeniero Industrial", "Ingeniero de RPA", "Especialista en Cloud FinOps", "Developer Advocate", "Technical Writer", "Chief Product Owner", "Product Designer Lead", "Revenue Operations Analyst", "Marketing Automation Specialist", "Paid Media Specialist", "Analista de Fraude", "Analista de Compliance", "Analista de Facturación", "Asistente de Finanzas",
  "Fundador", "Cofundador", "Director General (CEO)", "Director de Tecnología (CTO)", "Director de Producto (CPO)", "Director de Operaciones (COO)", "Director Financiero (CFO)",
  "Director de Marketing (CMO)", "Gerente General", "Gerente de TI",
];
