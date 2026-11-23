from app.core.unit_of_work import UnitOfWork
from .repositorio import RepositorioPedido
from .models import Pedido
from app.modules.productos.repositorio import RepositorioProducto
from app.modules.productos.models import Producto


class UnitOfWorkPedido(UnitOfWork):
    """Unit of Work específico para el módulo de pedidos."""
    
    @property
    def pedidos(self) -> RepositorioPedido:
        """Obtener el repositorio de pedidos."""
        return RepositorioPedido(self.sesion, Pedido)
    
    @property
    def productos(self) -> RepositorioProducto:
        """Obtener el repositorio de productos (para gestionar stock)."""
        return RepositorioProducto(self.sesion, Producto)
