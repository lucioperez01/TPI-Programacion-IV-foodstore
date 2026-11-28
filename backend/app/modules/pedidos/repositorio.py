from sqlmodel import select, col, func
from app.core.repositorio_base import RepositorioBase
from .models import Pedido


class RepositorioPedido(RepositorioBase[Pedido]):
    """Repositorio específico para operaciones de pedidos."""
    
    def listar_por_usuario(
        self,
        usuario_id: int,
        saltar: int = 0,
        limite: int = 20
    ) -> tuple[list[Pedido], int]:
        """
        Listar pedidos de un usuario con paginación.
        
        Args:
            usuario_id: ID del usuario
            saltar: Número de registros a saltar
            limite: Número máximo de registros
            
        Returns:
            Tupla con (lista de pedidos, total de pedidos)
        """
        sentencia = select(Pedido).where(Pedido.usuario_id == usuario_id)
        
        # Contar total
        sentencia_count = select(func.count()).select_from(Pedido).where(
            Pedido.usuario_id == usuario_id
        )
        total = self.sesion.exec(sentencia_count).one()
        
        # Aplicar paginación y ordenar por fecha descendente
        sentencia = sentencia.order_by(col(Pedido.created_at).desc())
        sentencia = sentencia.offset(saltar).limit(min(limite, 100))
        pedidos = self.sesion.exec(sentencia).all()
        
        return pedidos, total
    
    def listar_todos(
        self,
        estado: str | None = None,
        saltar: int = 0,
        limite: int = 20
    ) -> tuple[list[Pedido], int]:
        """
        Listar todos los pedidos con filtro opcional por estado.
        
        Args:
            estado: Filtro por estado (opcional)
            saltar: Número de registros a saltar
            limite: Número máximo de registros
            
        Returns:
            Tupla con (lista de pedidos, total de pedidos)
        """
        sentencia = select(Pedido)
        
        if estado:
            sentencia = sentencia.where(Pedido.estado == estado)
        
        # Contar total
        sentencia_count = select(func.count()).select_from(Pedido)
        if estado:
            sentencia_count = sentencia_count.where(Pedido.estado == estado)
        total = self.sesion.exec(sentencia_count).one()
        
        # Aplicar paginación y ordenar por fecha descendente
        sentencia = sentencia.order_by(col(Pedido.created_at).desc())
        sentencia = sentencia.offset(saltar).limit(min(limite, 100))
        pedidos = self.sesion.exec(sentencia).all()
        
        return pedidos, total
    
    def contar_por_estado(self) -> dict[str, int]:
        """
        Contar pedidos agrupados por estado.
        
        Returns:
            Diccionario con estado como clave y cantidad como valor
        """
        sentencia = select(Pedido.estado, func.count()).group_by(Pedido.estado)
        resultados = self.sesion.exec(sentencia).all()
        return dict(resultados)
    
    def sumar_total_por_estado(self, estado: str) -> float:
        """
        Sumar el total de pedidos en un estado específico.
        
        Args:
            estado: Estado a filtrar
            
        Returns:
            Suma total de los pedidos en ese estado
        """
        sentencia = select(func.sum(Pedido.total)).where(Pedido.estado == estado)
        resultado = self.sesion.exec(sentencia).one()
        return resultado or 0.0
    
    def contar_pedidos_hoy(self) -> int:
        """
        Contar pedidos creados hoy.
        
        Returns:
            Número de pedidos creados hoy
        """
        from datetime import date
        hoy = date.today()
        sentencia = select(func.count()).where(
            func.date(Pedido.created_at) == hoy
        )
        resultado = self.sesion.exec(sentencia).one()
        return resultado or 0
