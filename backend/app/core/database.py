from sqlmodel import create_engine, SQLModel, Session
from .config import configuracion

motor = create_engine(configuracion.DATABASE_URL, echo=False)

fabrica_sesiones = Session


def crear_tablas() -> None:
    """Crear todas las tablas de la base de datos."""
    SQLModel.metadata.create_all(motor)
