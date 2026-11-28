from sqlmodel import SQLModel
from pydantic import Field
from typing import Optional
from app.modules.categorias.schemas import CategoriaLeer


class ProductoCrear(SQLModel):
    """Schema para crear un nuevo producto."""
    categoria_id: int
    nombre: str = Field(min_length=1, max_length=100)
    descripcion: str = Field(default="", max_length=500)
    precio_base: float = Field(ge=0)
    imagen_url: str = Field(default="", max_length=500)
    stock: int = Field(default=0, ge=0)
    disponible: bool = True


class ProductoActualizar(SQLModel):
    """Schema para actualizar un producto."""
    categoria_id: Optional[int] = None
    nombre: Optional[str] = Field(None, min_length=1, max_length=100)
    descripcion: Optional[str] = Field(None, max_length=500)
    precio_base: Optional[float] = Field(None, ge=0)
    imagen_url: Optional[str] = Field(None, max_length=500)
    stock: Optional[int] = Field(None, ge=0)
    disponible: Optional[bool] = None


class ProductoStockActualizar(SQLModel):
    """Schema para actualizar solo el stock de un producto."""
    stock: int = Field(ge=0)
    disponible: Optional[bool] = None


class ProductoLeer(SQLModel):
    """Schema para leer datos de producto."""
    id: int
    categoria_id: int
    categoria: Optional[CategoriaLeer] = None
    nombre: str
    descripcion: str
    precio_base: float
    imagen_url: str
    stock: int
    disponible: bool
    activo: bool


class RespuestaPaginada(SQLModel):
    """Schema para respuesta paginada."""
    total: int
    items: list
