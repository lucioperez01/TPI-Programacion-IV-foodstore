from sqlmodel import SQLModel
from typing import Optional
from datetime import datetime


class UsuarioBase(SQLModel):
    """Schema base para usuarios."""
    username: str
    full_name: str
    email: str
    role: str = "user"
    disabled: bool = False


class UsuarioCrear(UsuarioBase):
    """Schema para crear un nuevo usuario."""
    password: str


class UsuarioLeer(UsuarioBase):
    """Schema para leer datos de usuario."""
    id: int
    created_at: datetime


class UsuarioActualizar(SQLModel):
    """Schema para actualizar un usuario."""
    full_name: Optional[str] = None
    email: Optional[str] = None
    role: Optional[str] = None
    disabled: Optional[bool] = None


class RespuestaPaginadaUsuarios(SQLModel):
    """Schema para respuesta paginada de usuarios."""
    total: int
    items: list[UsuarioLeer]
