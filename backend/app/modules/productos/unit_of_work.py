from app.core.unit_of_work import UnitOfWork
from .repositorio import RepositorioProducto
from .models import Producto


class UnitOfWorkProducto(UnitOfWork):
    """Unit of Work específico para el módulo de productos."""
    
    @property
    def productos(self) -> RepositorioProducto:
        """Obtener el repositorio de productos."""
        return RepositorioProducto(self.sesion, Producto)
