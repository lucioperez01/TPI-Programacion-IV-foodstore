from sqlmodel import SQLModel
from pydantic import Field
from typing import Optional


class CategoriaCrear(SQLModel):
    """Schema para crear una nueva categoría."""
    nombre: str = Field(min_length=2, max_length=100)
    descripcion: str = Field(default="", max_length=500)


class CategoriaActualizar(SQLModel):
    """Schema para actualizar una categoría."""
    nombre: Optional[str] = Field(None, min_length=2, max_length=100)
    descripcion: Optional[str] = Field(None, max_length=500)


class CategoriaLeer(SQLModel):
    """Schema para leer datos de categoría."""
    id: int
    nombre: str
    descripcion: str
    activo: bool
