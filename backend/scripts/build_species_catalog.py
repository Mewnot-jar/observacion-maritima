#!/usr/bin/env python3
"""Arma el CSV del catálogo de especies (etapa 4 de la fase 9).

Lee species_list.txt, valida cada nombre científico y escribe species_catalog.csv
para que lo revises a mano antes de cargarlo a la base de datos.

- WoRMS es la autoridad de nombres científicos: si el nombre de la lista ya no es
  el aceptado, se usa el nombre válido y el antiguo pasa a los alias.
- iNaturalist aporta el nombre común en español (locale=es) y es el respaldo para
  las aves que WoRMS no tenga.
- No se descargan imágenes. Los nombres de WoRMS se citan en el README (CC BY).

Solo usa la librería estándar. Se corre desde la raíz del repo, fuera de Docker:
    python3 backend/scripts/build_species_catalog.py            # lista completa
    python3 backend/scripts/build_species_catalog.py --limite 5 # prueba rápida
"""
import csv
import json
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

CARPETA = Path(__file__).resolve().parent
LISTA = CARPETA / "species_list.txt"
SALIDA = CARPETA / "species_catalog.csv"

WORMS = "https://www.marinespecies.org/rest"
INAT = "https://api.inaturalist.org/v1"
# iNaturalist pide no pasar de 60 consultas por minuto: 1,1 s entre consultas
# da unas 54 por minuto.
PAUSA = 1.1
USER_AGENT = "ike-mar-catalogo/0.1 (proyecto universitario, github.com/Mewnot-jar)"

CATEGORIAS = {"ave", "mamifero_marino", "pez", "invertebrado", "alga_flora", "otro"}
# Revisión de sentido común: la clase de WoRMS debe calzar con la categoría.
CLASE_A_CATEGORIA = {"Aves": "ave", "Mammalia": "mamifero_marino"}

COLUMNAS = [
    "categoria", "nombre_cientifico", "nombre_comun", "alias",
    "source", "source_id", "comun_lista", "comun_inat", "avisos",
]


def pedir_json(url, reintentos=2):
    """GET que devuelve JSON, o None si no hay resultado (vacío, 400 o 404)."""
    pedido = urllib.request.Request(
        url, headers={"User-Agent": USER_AGENT, "Accept": "application/json"}
    )
    for intento in range(reintentos + 1):
        try:
            with urllib.request.urlopen(pedido, timeout=30) as respuesta:
                cuerpo = respuesta.read()
            time.sleep(PAUSA)
            # WoRMS responde 204 sin cuerpo cuando no encuentra nada.
            return json.loads(cuerpo.decode("utf-8")) if cuerpo else None
        except urllib.error.HTTPError as error:
            time.sleep(PAUSA)
            if error.code in (400, 404):
                return None
            if error.code in (429, 500, 502, 503, 504) and intento < reintentos:
                time.sleep(10 * (intento + 1))  # esperamos más antes de reintentar
                continue
            raise
        except urllib.error.URLError:
            if intento < reintentos:
                time.sleep(5)
                continue
            raise
    return None


def capitalizar(texto):
    """Primera letra en mayúscula, sin tocar el resto."""
    return texto[:1].upper() + texto[1:] if texto else texto


def leer_lista():
    """Lee species_list.txt y devuelve [(categoria, nombre_cientifico, comun_sugerido)]."""
    filas = []
    for numero, linea in enumerate(LISTA.read_text(encoding="utf-8").splitlines(), start=1):
        linea = linea.strip()
        if not linea or linea.startswith("#"):
            continue
        partes = [p.strip() for p in linea.split("|")]
        if len(partes) < 2 or partes[0] not in CATEGORIAS or not partes[1]:
            sys.exit(f"species_list.txt, línea {numero}: formato inválido -> {linea}")
        comun = partes[2] if len(partes) > 2 else ""
        filas.append((partes[0], partes[1], comun))
    return filas


def buscar_worms(nombre):
    """Busca el nombre en WoRMS y devuelve su registro válido, o None."""
    url = f"{WORMS}/AphiaRecordsByName/{urllib.parse.quote(nombre)}?like=false&marine_only=false"
    registros = pedir_json(url)
    if not registros:
        return None
    especies = [r for r in registros if r.get("rank") == "Species"] or registros
    # Si hay varios (homónimos), preferimos el que está aceptado.
    especies.sort(key=lambda r: r.get("status") != "accepted")
    registro = especies[0]
    if not registro.get("valid_AphiaID") or not registro.get("valid_name"):
        return None
    return {
        "nombre_buscado": registro.get("scientificname", ""),
        "estado": registro.get("status", ""),
        "valido": registro["valid_name"],
        "aphia_id": registro["valid_AphiaID"],
        "clase": registro.get("class") or "",
    }


def buscar_inat(nombre):
    """Busca la especie en iNaturalist con nombre común en español, o None.

    Solo se acepta un resultado cuyo nombre (o nombre antiguo buscado) sea
    exactamente el pedido, para no mezclar especies parecidas.
    """
    url = f"{INAT}/taxa?q={urllib.parse.quote(nombre)}&rank=species&locale=es&per_page=5"
    datos = pedir_json(url)
    if not datos or not datos.get("results"):
        return None
    buscado = nombre.lower()
    for taxon in datos["results"]:
        coincide = (taxon.get("name") or "").lower() == buscado
        coincide = coincide or (taxon.get("matched_term") or "").lower() == buscado
        if coincide:
            return {
                "id": taxon["id"],
                "nombre": taxon["name"],
                "comun": capitalizar(taxon.get("preferred_common_name") or ""),
            }
    return None


def procesar(categoria, nombre_lista, comun_lista):
    """Devuelve (fila_csv, avisos). La fila es None si no se encontró en ninguna fuente."""
    avisos = []
    worms = buscar_worms(nombre_lista)
    inat = buscar_inat(nombre_lista)
    # Si el nombre de la lista es antiguo, probamos también con el válido de WoRMS.
    if inat is None and worms and worms["valido"].lower() != nombre_lista.lower():
        inat = buscar_inat(worms["valido"])

    # Para las aves, WoRMS suele ir atrasado en nombres científicos (por ejemplo
    # Puffinus griseus en vez de Ardenna grisea): si iNaturalist las tiene, manda iNaturalist.
    usar_worms = worms and not (categoria == "ave" and inat)
    if usar_worms:
        source, source_id, cientifico = "worms", str(worms["aphia_id"]), worms["valido"]
        if worms["estado"] != "accepted":
            avisos.append(f"WoRMS: '{nombre_lista}' no es el nombre aceptado; se usa {cientifico}")
        clase_esperada = CLASE_A_CATEGORIA.get(worms["clase"])
        if clase_esperada and clase_esperada != categoria:
            avisos.append(f"La clase {worms['clase']} no calza con la categoría {categoria}")
    elif inat:
        source, source_id, cientifico = "inaturalist", str(inat["id"]), inat["nombre"]
        avisos.append("El nombre científico viene de iNaturalist")
    else:
        return None, ["No se encontró en WoRMS ni en iNaturalist"]

    comun_inat = inat["comun"] if inat else ""
    if inat is None:
        avisos.append("Sin coincidencia exacta en iNaturalist")
    elif not comun_inat:
        avisos.append("iNaturalist no tiene nombre en español")

    # El nombre sugerido en la lista manda; si falta, se usa el de iNaturalist.
    comun = comun_lista or comun_inat
    if not comun:
        avisos.append("Falta el nombre común: complétalo a mano")

    # Alias: los otros nombres por los que la gente podría buscar.
    alias = []
    ya_usados = {comun.lower(), cientifico.lower()}
    candidatos = [comun_inat, comun_lista, nombre_lista, inat["nombre"] if inat else ""]
    for candidato in candidatos:
        if candidato and candidato.lower() not in ya_usados:
            alias.append(candidato)
            ya_usados.add(candidato.lower())

    fila = {
        "categoria": categoria,
        "nombre_cientifico": cientifico,
        "nombre_comun": comun,
        "alias": ";".join(alias),
        "source": source,
        "source_id": source_id,
        "comun_lista": comun_lista,
        "comun_inat": comun_inat,
        "avisos": " | ".join(avisos),
    }
    return fila, avisos


def main():
    limite = None
    if "--limite" in sys.argv:
        limite = int(sys.argv[sys.argv.index("--limite") + 1])

    lista = leer_lista()
    if limite:
        lista = lista[:limite]
    print(f"{len(lista)} nombres, unos {len(lista) * 3 * PAUSA / 60:.0f} minutos.\n")

    filas, no_encontrados, vistos = [], [], set()
    for numero, (categoria, nombre, comun_lista) in enumerate(lista, start=1):
        fila, avisos = procesar(categoria, nombre, comun_lista)
        if fila is None:
            no_encontrados.append(nombre)
            print(f"[{numero}/{len(lista)}] {nombre} -> NO ENCONTRADO")
            continue
        clave = (fila["source"], fila["source_id"])
        if clave in vistos:
            print(f"[{numero}/{len(lista)}] {nombre} -> repetido ({fila['nombre_cientifico']}), se omite")
            continue
        vistos.add(clave)
        filas.append(fila)
        print(f"[{numero}/{len(lista)}] {nombre} -> {fila['nombre_cientifico']} "
              f"({fila['source']}) | {fila['nombre_comun'] or '?'}")
        for aviso in avisos:
            print(f"      ! {aviso}")

    # utf-8-sig para que LibreOffice y Excel abran bien las tildes.
    with SALIDA.open("w", newline="", encoding="utf-8-sig") as archivo:
        escritor = csv.DictWriter(archivo, fieldnames=COLUMNAS)
        escritor.writeheader()
        escritor.writerows(filas)

    print(f"\nListo: {len(filas)} filas en {SALIDA.name}")
    por_categoria = {}
    for fila in filas:
        por_categoria[fila["categoria"]] = por_categoria.get(fila["categoria"], 0) + 1
    print("Por categoría:", por_categoria)
    print("Con avisos:", sum(1 for fila in filas if fila["avisos"]))
    if no_encontrados:
        print("No encontrados:", ", ".join(no_encontrados))


if __name__ == "__main__":
    main()