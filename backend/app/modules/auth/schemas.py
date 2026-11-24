from sqlmodel import SQLModel
from pydantic import Field, EmailStr
from typing import Optional


class UsuarioRegistro(SQLModel):
    """Schema para registro de nuevo usuario."""
    username: str = Field(min_length=3, max_length=50)
    email: EmailStr = Field(max_length=100)
    password: str = Field(min_length=6, max_length=100)
    full_name: str = Field(min_length=1, max_length=100)


class UsuarioPublico(SQLModel):
    """Schema para datos públicos de usuario."""
    id: int
    username: str
    email: str
    full_name: str
    role: str
    disabled: bool


class UsuarioLogin(SQLModel):
    """Schema para formulario de login."""
    username: str
    password: str


class TokenMensaje(SQLModel):
    """Schema para mensaje de respuesta de token."""
    mensaje: str


class LoginRespuesta(SQLModel):
    """Schema para respuesta completa de login."""
    mensaje: str
    usuario: UsuarioPublico


class UsuarioActualizar(SQLModel):
    """Schema para actualizar datos de usuario."""
    full_name: Optional[str] = Field(None, max_length=100)
    email: Optional[EmailStr] = Field(None, max_length=100)
