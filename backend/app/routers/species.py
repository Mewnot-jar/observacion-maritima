from fastapi import APIRouter, Depends, Query
from sqlalchemy import case, func, or_
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Species
from app.schemas import SpeciesOut

router = APIRouter(prefix="/api/species", tags=["species"])


def _normalizar(valor):
    """Minúsculas y sin tildes, calculado en la base de datos.

    Se llama a extensions.unaccent con el esquema explícito porque la conexión
    del backend no siempre incluye "extensions" en su search_path.
    """
    return func.lower(func.extensions.unaccent(valor))


@router.get("", response_model=list[SpeciesOut])
def list_species(
    q: str | None = Query(default=None, description="Busca por nombre comun, cientifico o alias, sin tildes"),
    category: str | None = Query(default=None, description="Filtra por categoria"),
    db: Session = Depends(get_db),
):
    query = db.query(Species)
    texto = (q or "").strip()

    if texto:
        # % y _ son comodines de LIKE: se escapan para que "100%" busque ese texto.
        escapado = texto.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
        contiene = _normalizar(f"%{escapado}%")
        empieza = _normalizar(f"{escapado}%")

        nombre_comun = _normalizar(Species.common_name)
        nombre_cientifico = _normalizar(func.coalesce(Species.scientific_name, ""))
        # Los alias se unen en un solo texto para buscar en todos a la vez.
        alias = _normalizar(func.array_to_string(Species.aliases, " "))

        query = query.filter(
            or_(
                nombre_comun.like(contiene, escape="\\"),
                nombre_cientifico.like(contiene, escape="\\"),
                alias.like(contiene, escape="\\"),
            )
        )

        # Primero los nombres comunes que empiezan con lo escrito, después los
        # científicos, después el resto; dentro de cada grupo, por orden alfabético.
        relevancia = case(
            (nombre_comun.like(empieza, escape="\\"), 0),
            (nombre_cientifico.like(empieza, escape="\\"), 1),
            else_=2,
        )
        query = query.order_by(relevancia, Species.common_name)
    else:
        query = query.order_by(Species.common_name)

    if category:
        query = query.filter(Species.category == category)

    return query.limit(20).all()