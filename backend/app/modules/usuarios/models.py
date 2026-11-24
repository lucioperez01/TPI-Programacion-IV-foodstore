from sqlmodel import SQLModel, Field, Relationship
from typing import Optional, TYPE_CHECKING
from datetime import datetime, timezone

if TYPE_CHECKING:
    from app.modules.pedidos.models import Pedido


class Usuario(SQLModel, table=True):
    """Modelo de usuario del sistema."""
    
    # Campos
    id: Optional[int] = Field(default=None, primary_key=True)
    username: str = Field(unique=True, index=True, max_length=50)
    full_name: str = Field(max_length=100)
    email: str = Field(unique=True, index=True, max_length=100)
    hashed_password: str
    role: str = Field(default="user", max_length=20)  # "user" o "admin"
    disabled: bool = Field(default=False)  # Baja lógica
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    
    # Relaciones
    pedidos: list["Pedido"] = Relationship(back_populates="usuario")
