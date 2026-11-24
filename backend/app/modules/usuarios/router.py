from fastapi import APIRouter, Depends, HTTPException, status, Query
from .service import ServicioUsuario
from .unit_of_work import UnitOfWorkUsuario
from .schemas import UsuarioLeer, RespuestaPaginadaUsuarios
from app.core.deps import requerir_roles, obtener_usuario_activo
from app.modules.usuarios.models import Usuario


router = APIRouter()


def obtener_servicio_usuario() -> ServicioUsuario:
    """Dependency para obtener el servicio de usuarios."""
    uow = UnitOfWorkUsuario()
    return ServicioUsuario(uow)


@router.get("/", response_model=RespuestaPaginadaUsuarios)
def buscar_usuarios(
    username: str | None = Query(None, description="Filtro por username (búsqueda parcial)"),
    role: str | None = Query(None, description="Filtro por rol"),
    saltar: int = Query(0, ge=0, description="Número de registros a saltar"),
    limite: int = Query(20, ge=1, le=100, description="Número máximo de registros"),
    servicio: ServicioUsuario = Depends(obtener_servicio_usuario),
    _: None = Depends(requerir_roles(["admin"]))
):
    """
    Buscar usuarios con filtros y paginación (solo admin).
    
    - Requiere: rol admin
    - Retorna: lista paginada de usuarios
    """
    return servicio.buscar(
        username=username,
        role=role,
        saltar=saltar,
        limite=limite
    )


@router.get("/{id}", response_model=UsuarioLeer)
def obtener_usuario(
    id: int,
    servicio: ServicioUsuario = Depends(obtener_servicio_usuario),
    _: None = Depends(requerir_roles(["admin"]))
):
    """
    Obtener un usuario por ID (solo admin).
    
    - Requiere: rol admin
    - Retorna: usuario encontrado
    - Errores: 404 si no existe
    """
    return servicio.obtener(id)


@router.patch("/{id}/activar", response_model=UsuarioLeer)
def activar_usuario(
    id: int,
    servicio: ServicioUsuario = Depends(obtener_servicio_usuario),
    _: None = Depends(requerir_roles(["admin"]))
):
    """
    Activar un usuario (solo admin).
    
    - Requiere: rol admin
    - Retorna: usuario actualizado
    - Errores: 404 si no existe
    """
    return servicio.activar(id)


@router.patch("/{id}/desactivar", response_model=UsuarioLeer)
def desactivar_usuario(
    id: int,
    servicio: ServicioUsuario = Depends(obtener_servicio_usuario),
    usuario_actual: Usuario = Depends(requerir_roles(["admin"]))
):
    """
    Desactivar un usuario (solo admin).
    
    - Requiere: rol admin
    - Retorna: usuario actualizado
    - Errores: 
        - 404 si no existe
        - 400 si intenta desactivarse a sí mismo
        - 400 si es el último admin activo
    """
    return servicio.desactivar(id, usuario_actual.id)
