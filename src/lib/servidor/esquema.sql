-- Cuentas del CV builder, su sesión y los datos de cada persona para su CV.
-- `paso` es hasta dónde llegó en el formulario por pasos, para retomarlo.
create table if not exists cuentas_cv (
  id serial primary key,
  correo text not null unique,
  nombre text not null,
  clave_hash text not null,
  creado timestamptz not null default now()
);
create table if not exists sesiones_cv (
  token_hash text primary key,
  cuenta_id integer not null references cuentas_cv(id) on delete cascade,
  expira timestamptz not null
);
create table if not exists datos_cv (
  cuenta_id integer primary key references cuentas_cv(id) on delete cascade,
  datos jsonb not null,
  paso integer not null default 0,
  plantilla text not null default 'harvard',
  actualizado timestamptz not null default now()
);
-- Quién cambió por última vez el CV y cuántas veces lo hizo la consola (para la transmisión en vivo).
alter table datos_cv add column if not exists version integer not null default 0;
alter table datos_cv add column if not exists origen text not null default '';
-- Descargas de quien usa Leaf sin cuenta (`token_hash` es la huella de su IP).
create table if not exists descargas_anonimas (
  token_hash text primary key,
  n integer not null default 0,
  actualizado timestamptz not null default now()
);
-- El contenido de cada CV descargado.
create table if not exists descargas_cv (
  id serial primary key,
  cuenta_id integer references cuentas_cv(id) on delete cascade,
  formato text not null,
  datos jsonb not null,
  creado timestamptz not null default now()
);
-- Los últimos cambios de cada CV (hasta 100 por cuenta), para volver a una versión anterior.
create table if not exists historial_cv (
  id serial primary key,
  cuenta_id integer not null references cuentas_cv(id) on delete cascade,
  que text not null,
  datos jsonb not null,
  creado timestamptz not null default now()
);
-- Tokens para usar Leaf desde la terminal. Solo se guarda la huella.
create table if not exists tokens_cv (
  id serial primary key,
  cuenta_id integer not null references cuentas_cv(id) on delete cascade,
  token_hash text not null unique,
  creado timestamptz not null default now(),
  usado timestamptz,
  expira timestamptz not null
);
-- Enlace público para que cualquiera previsualice un CV (solo lectura). El token es el enlace.
create table if not exists cv_compartidos (
  cuenta_id integer primary key references cuentas_cv(id) on delete cascade,
  token text not null unique,
  activo boolean not null default true,
  creado timestamptz not null default now()
);
