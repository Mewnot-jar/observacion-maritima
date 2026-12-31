-- Catálogo de especies: extensión de búsqueda sin tildes y columnas de origen.
-- Solo agrega; no borra ni cambia nada de lo que ya existe.

-- unaccent permite que "pelicano" encuentre "Pelícano".
create extension if not exists unaccent with schema extensions;

alter table public.species
  -- De dónde viene la fila: 'seed' (las 10 iniciales), 'worms' o 'inaturalist'.
  add column if not exists source text not null default 'seed',
  -- Identificador en la fuente (AphiaID en WoRMS), para refrescar nombres después.
  add column if not exists source_id text,
  -- Otros nombres comunes o científicos antiguos, por los que también se busca.
  add column if not exists aliases text[] not null default '{}';

-- Una misma fuente no puede traer dos veces el mismo identificador.
-- Parcial: las filas sin identificador (las 10 iniciales) no cuentan.
create unique index if not exists species_source_source_id_idx
  on public.species (source, source_id)
  where source_id is not null;