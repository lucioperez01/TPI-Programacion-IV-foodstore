from sqlmodel import SQLModel, Field, Relationship
from typing import Optional


class Producto(SQLModel, table=True):
    """Modelo de producto del catálogo."""
    
    # Campos
    id: Optional[int] = Field(default=None, primary_key=True)
    categoria_id: int = Field(foreign_key="categoria.id", index=True)
    nombre: str = Field(index=True, max_length=100)
    descripcion: str = Field(default="", max_length=500)
    precio_base: float = Field(ge=0)  # Precio base del producto
    imagen_url: str = Field(default="", max_length=500)  # URL de la imagen
    stock: int = Field(default=0, ge=0)  # Cantidad disponible
    disponible: bool = Field(default=True)  # Si está disponible para venta
    activo: bool = Field(default=True)  # Baja lógica
    
    # Relaciones
    categoria: Optional["Categoria"] = Relationship(back_populates="productos")
    detalles: list["DetallePedido"] = Relationship(back_populates="producto")
