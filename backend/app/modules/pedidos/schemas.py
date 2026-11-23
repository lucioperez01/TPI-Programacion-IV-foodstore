from sqlmodel import SQLModel
from pydantic import Field
from typing import Optional
from datetime import datetime


class DetallePedidoCrear(SQLModel):
    """Schema para crear un detalle de pedido."""
    producto_id: int
    cantidad: int = Field(gt=0, description="Cantidad debe ser mayor a 0")


class PedidoCrear(SQLModel):
    """Schema para crear un nuevo pedido."""
    forma_pago: str = Field(
        pattern="^(EFECTIVO|TRANSFERENCIA)$",
        description="Forma de pago: EFECTIVO o TRANSFERENCIA"
    )
    direccion_entrega: str = Field(
        min_length=5,
        max_length=200,
        description="Dirección de entrega (5-200 caracteres)"
    )
    notas: Optional[str] = Field(
        default=None,
        max_length=500,
        description="Notas adicionales (opcional)"
    )
    items: list[DetallePedidoCrear] = Field(
        min_length=1,
        description="Debe tener al menos un item"
    )


class DetallePedidoLeer(SQLModel):
    """Schema para leer datos de detalle de pedido."""
    id: int
    pedido_id: int
    producto_id: int
    cantidad: int
    nombre_producto: str
    precio_unitario: float
    subtotal: float


class PedidoLeer(SQLModel):
    """Schema para leer datos de pedido."""
    id: int
    usuario_id: int
    estado: str
    forma_pago: str
    direccion_entrega: str
    notas: Optional[str]
    total: float
    created_at: datetime
    updated_at: datetime
    items: list[DetallePedidoLeer]


class CambioEstadoPedido(SQLModel):
    """Schema para cambiar el estado de un pedido."""
    estado: str = Field(
        pattern="^(EN_PREPARACION|ENTREGADO|CANCELADO)$",
        description="Nuevo estado del pedido"
    )


class ResumenPedidos(SQLModel):
    """Schema para resumen de pedidos."""
    total_pedidos: int
    pedidos_pendientes: int
    pedidos_en_preparacion: int
    pedidos_entregados: int
    pedidos_cancelados: int
    total_ventas: float


class RespuestaPaginadaPedidos(SQLModel):
    """Schema para respuesta paginada de pedidos."""
    total: int
    items: list[PedidoLeer]
