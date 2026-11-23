from sqlmodel import select
from app.core.repositorio_base import RepositorioBase
from .models import Categoria


class RepositorioCategoria(RepositorioBase[Categoria]):
    """Repositorio específico para operaciones de categorías."""
    
    def obtener_por_nombre(self, nombre: str) -> Categoria | None:
        """Obtener una categoría por su nombre."""
        sentencia = select(Categoria).where(Categoria.nombre == nombre)
        return self.sesion.exec(sentencia).first()
