from typing import TypeVar, Generic, Type
from sqlmodel import SQLModel, Session, select

T = TypeVar("T", bound=SQLModel)


class RepositorioBase(Generic[T]):
    """Repositorio genérico para operaciones CRUD básicas."""
    
    def __init__(self, sesion: Session, modelo: Type[T]):
        self.sesion = sesion
        self.modelo = modelo
    
    def obtener_por_id(self, id: int) -> T | None:
        """Obtener un registro por su ID."""
        return self.sesion.get(self.modelo, id)
    
    def obtener_todos(self) -> list[T]:
        """Obtener todos los registros del modelo."""
        sentencia = select(self.modelo)
        return self.sesion.exec(sentencia).all()
    
    def agregar(self, obj: T) -> T:
        """Agregar un nuevo registro a la sesión."""
        self.sesion.add(obj)
        self.sesion.flush()
        return obj
    
    def eliminar(self, obj: T) -> None:
        """Eliminar un registro de la sesión."""
        self.sesion.delete(obj)
