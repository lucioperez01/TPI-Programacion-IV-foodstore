from sqlmodel import SQLModel, Field, Relationship
from typing import Optional


class Categoria(SQLModel, table=True):
    """Modelo de categoría de productos."""
    
    # Campos
    id: Optional[int] = Field(default=None, primary_key=True)
    nombre: str = Field(unique=True, index=True, min_length=2, max_length=100)
    descripcion: str = Field(default="", max_length=500)
    activo: bool = Field(default=True)  # Baja lógica
    
    # Relaciones
    productos: list["Producto"] = Relationship(back_populates="categoria")
