from sqlmodel import select, col, func
from app.core.repositorio_base import RepositorioBase
from .models import Producto


class RepositorioProducto(RepositorioBase[Producto]):
    """Repositorio específico para operaciones de productos."""
    
    def buscar(
        self,
        search: str | None = None,
        categoria_id: int | None = None,
        disponible: bool | None = None,
        saltar: int = 0,
        limite: int = 20
    ) -> tuple[list[Producto], int]:
        """
        Buscar productos con filtros y paginación.
        
        Args:
            search: Filtro por nombre (búsqueda parcial)
            categoria_id: Filtro por ID de categoría
            disponible: Filtro por disponibilidad
            saltar: Número de registros a saltar (paginación)
            limite: Número máximo de registros a retornar
            
        Returns:
            Tupla con (lista de productos, total de registros)
        """
        # Consulta base: solo productos activos
        sentencia = select(Producto).where(Producto.activo == True)
        
        # Aplicar filtros opcionales
        if search:
            sentencia = sentencia.where(col(Producto.nombre).contains(search))
        
        if categoria_id is not None:
            sentencia = sentencia.where(Producto.categoria_id == categoria_id)
        
        if disponible is not None:
            sentencia = sentencia.where(Producto.disponible == disponible)
        
        # Contar total antes de paginar
        sentencia_count = select(func.count()).select_from(Producto).where(Producto.activo == True)
        if search:
            sentencia_count = sentencia_count.where(col(Producto.nombre).contains(search))
        if categoria_id is not None:
            sentencia_count = sentencia_count.where(Producto.categoria_id == categoria_id)
        if disponible is not None:
            sentencia_count = sentencia_count.where(Producto.disponible == disponible)
        total = self.sesion.exec(sentencia_count).one()
        
        # Aplicar paginación
        sentencia = sentencia.offset(saltar).limit(min(limite, 100))
        productos = self.sesion.exec(sentencia).all()
        
        return productos, total
