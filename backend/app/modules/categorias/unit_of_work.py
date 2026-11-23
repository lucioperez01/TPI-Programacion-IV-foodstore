from app.core.unit_of_work import UnitOfWork
from .repositorio import RepositorioCategoria
from .models import Categoria


class UnitOfWorkCategoria(UnitOfWork):
    """Unit of Work específico para el módulo de categorías."""
    
    @property
    def categorias(self) -> RepositorioCategoria:
        """Obtener el repositorio de categorías."""
        return RepositorioCategoria(self.sesion, Categoria)
