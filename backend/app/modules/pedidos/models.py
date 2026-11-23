from sqlmodel import SQLModel, Field, Relationship
from typing import Optional
from datetime import datetime


class Pedido(SQLModel, table=True):
    """Modelo de pedido de un usuario."""
    
    # Campos
    id: Optional[int] = Field(default=None, primary_key=True)
    usuario_id: int = Field(foreign_key="usuario.id", index=True)
    estado: str = Field(default="PENDIENTE", max_length=20)  # Máquina de estados
    forma_pago: str = Field(max_length=20)  # "EFECTIVO" o "TRANSFERENCIA"
    direccion_entrega: str = Field(min_length=5, max_length=200)
    notas: Optional[str] = Field(default=None, max_length=500)
    total: float = Field(default=0.0, ge=0)  # Total del pedido (inmutable)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    # Relaciones
    usuario: Optional["Usuario"] = Relationship(back_populates="pedidos")
    items: list["DetallePedido"] = Relationship(back_populates="pedido")


class DetallePedido(SQLModel, table=True):
    """Modelo de línea de pedido (detalle inmutable)."""
    
    # Campos
    id: Optional[int] = Field(default=None, primary_key=True)
    pedido_id: int = Field(foreign_key="pedido.id", index=True)
    producto_id: int = Field(foreign_key="producto.id", index=True)
    cantidad: int = Field(ge=1)  # Cantidad del producto
    nombre_producto: str = Field(max_length=100)  # Copia inmutable del nombre
    precio_unitario: float = Field(ge=0)  # Copia inmutable del precio
    subtotal: float = Field(ge=0)  # precio_unitario * cantidad
    
    # Relaciones
    pedido: Optional["Pedido"] = Relationship(back_populates="items")
    producto: Optional["Producto"] = Relationship(back_populates="detalles")
