#!/usr/bin/env python3
"""Genera la migración SQL que carga el catálogo de especies (etapa 5).

Uso, desde la raíz del repo:
    npx supabase migration new seed_species_catalog      # crea el archivo vacío
    python3 backend/scripts/make_species_migration.py supabase/migrations/<archivo>.sql

Lee species_catalog.csv (ya revisado a mano) y escribe el SQL en el archivo indicado.
"""
import csv
import sys
from pathlib import Path

CSV = Path(__file__).resolve().parent / "species_catalog.csv"
CATEGORIAS = {"ave", "mamifero_marino", "pez", "invertebrado", "alga_flora", "otro"}


def sql_texto(valor):
    """Texto entre comillas simples, duplicando las comillas internas."""
    return "'" + valor.replace("'", "''") + "'"


def sql_lista(valores):
    """Lista de textos como arreglo de PostgreSQL."""
    if not valores:
        return "'{}'::text[]"
    return "array[" + ", ".join(sql_texto(v) for v in valores) + "]::text[]"


def leer_filas():
    """Lee el CSV y detiene todo si alguna fila tiene un problema."""
    filas, vistos = [], set()
    with CSV.open(encoding="utf-8-sig", newline="") as archivo:
        for numero, fila in enumerate(csv.DictReader(archivo), start=2):
            nombre = fila["nombre_cientifico"].strip()
            for campo in ("categoria", "nombre_cientifico", "nombre_comun", "source", "source_id"):
                if not fila[campo].strip():
                    sys.exit(f"CSV, línea {numero} ({nombre or '?'}): falta '{campo}'")
            if fila["categoria"].strip() not in CATEGORIAS:
                sys.exit(f"CSV, línea {numero} ({nombre}): categoría inválida '{fila['categoria']}'")
            clave = (fila["source"].strip(), fila["source_id"].strip())
            if clave in vistos:
                sys.exit(f"CSV, línea {numero} ({nombre}): repetida (misma fuente e identificador)")
            vistos.add(clave)
            alias = [a.strip() for a in fila["alias"].split(";") if a.strip()]
            filas.append((
                fila["categoria"].strip(), nombre, fila["nombre_comun"].strip(),
                alias, clave[0], clave[1],
            ))
    return filas


ENCABEZADO = """-- Catálogo de especies, generado por backend/scripts/make_species_migration.py
-- a partir de backend/scripts/species_catalog.csv.
-- Nombres científicos: WoRMS (https://www.marinespecies.org, CC BY) e iNaturalist.
-- Se puede correr más de una vez sin duplicar filas.

-- Corrección de la semilla: "Jaiba marmola" tenía el nombre científico de la jaiba peluda.
update public.species
   set scientific_name = 'Metacarcinus edwardsii'
 where common_name = 'Jaiba marmola'
   and scientific_name = 'Cancer setosus'
   and source_id is null;

drop table if exists catalogo_tmp;
create temporary table catalogo_tmp (
  categoria text,
  nombre_cientifico text,
  nombre_comun text,
  aliases text[],
  source text,
  source_id text
);

insert into catalogo_tmp (categoria, nombre_cientifico, nombre_comun, aliases, source, source_id) values
"""

PIE = """;

-- 1) Las especies de la semilla (sin source_id) se reconocen por su nombre científico
--    actual o antiguo, y conservan su id y su nombre común.
update public.species s
   set scientific_name = c.nombre_cientifico,
       source = c.source,
       source_id = c.source_id,
       aliases = (select coalesce(array_agg(distinct a order by a), '{}'::text[])
                    from unnest(s.aliases || c.aliases) a)
  from catalogo_tmp c
 where s.source_id is null
   and (
        lower(s.scientific_name) = lower(c.nombre_cientifico)
        or lower(s.scientific_name) = any (select lower(a) from unnest(c.aliases) a)
   );

-- 2) El resto se agrega, salvo lo que ya esté cargado.
insert into public.species (common_name, scientific_name, category, source, source_id, aliases)
select c.nombre_comun, c.nombre_cientifico, c.categoria::public.species_category,
       c.source, c.source_id, c.aliases
  from catalogo_tmp c
 where not exists (
   select 1 from public.species s
    where s.source = c.source and s.source_id = c.source_id
 );

drop table catalogo_tmp;
"""


def main():
    if len(sys.argv) != 2:
        sys.exit("Uso: python3 backend/scripts/make_species_migration.py supabase/migrations/<archivo>.sql")
    destino = Path(sys.argv[1])
    filas = leer_filas()
    valores = ",\n".join(
        "  ({}, {}, {}, {}, {}, {})".format(
            sql_texto(categoria), sql_texto(cientifico), sql_texto(comun),
            sql_lista(alias), sql_texto(source), sql_texto(source_id),
        )
        for categoria, cientifico, comun, alias, source, source_id in filas
    )
    destino.write_text(ENCABEZADO + valores + PIE, encoding="utf-8")
    print(f"{len(filas)} especies escritas en {destino}")


if __name__ == "__main__":
    main()