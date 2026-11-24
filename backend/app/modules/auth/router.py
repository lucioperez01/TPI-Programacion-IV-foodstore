import logging
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status, Response, Cookie
from fastapi.security import OAuth2PasswordRequestForm
from sqlmodel import Session
from .service import ServicioAuth
from .schemas import UsuarioRegistro, UsuarioPublico, TokenMensaje, LoginRespuesta
from app.core.database import fabrica_sesiones
from app.core.deps import obtener_usuario_activo
from app.modules.usuarios.models import Usuario

logger = logging.getLogger(__name__)


router = APIRouter()


def obtener_servicio_auth(
    sesion: Annotated[Session, Depends(fabrica_sesiones)]
) -> ServicioAuth:
    """Dependency para obtener el servicio de autenticación."""
    return ServicioAuth(sesion)


@router.post("/registro", response_model=UsuarioPublico, status_code=status.HTTP_201_CREATED)
def registrar_usuario(
    datos: UsuarioRegistro,
    servicio: Annotated[ServicioAuth, Depends(obtener_servicio_auth)]
):
    """
    Registrar un nuevo usuario con rol 'user'.
    
    - Requiere: username, email, password, full_name
    - Retorna: datos públicos del usuario creado
    - Errores: 409 si username o email ya existen
    """
    return servicio.registrar(datos)


@router.post("/token", response_model=LoginRespuesta)
def login(
    response: Response,
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
    servicio: Annotated[ServicioAuth, Depends(obtener_servicio_auth)]
):
    """
    Autenticar usuario y establecer cookie JWT.
    
    - Requiere: username, password (formulario OAuth2)
    - Establece: cookie HttpOnly access_token
    - Retorna: datos del usuario autenticado
    - Errores: 401 credenciales inválidas, 400 cuenta desactivada
    """
    logger.info(f"POST /token - Recibida petición de login para usuario: {form_data.username}")
    
    try:
        token = servicio.login(form_data.username, form_data.password)
        logger.info(f"Token generado exitosamente para usuario: {form_data.username}")
    except HTTPException as e:
        logger.error(f"Error en login: {e.detail}")
        raise
    
    # Establecer cookie HttpOnly
    response.set_cookie(
        key="access_token",
        value=f"Bearer {token}",
        httponly=True,
        max_age=30 * 60,  # 30 minutos
        samesite="lax",   # Funciona mejor en desarrollo local
        secure=False,     # False para desarrollo local (HTTP)
        # No especificar domain para que el navegador lo maneje
    )
    logger.info("Cookie establecida en la respuesta")
    
    # Obtener datos del usuario para devolver en la respuesta
    usuario_publico = servicio.obtener_usuario_por_username(form_data.username)
    logger.info(f"Respuesta de login exitosa para usuario: {usuario_publico.username}")
    
    return LoginRespuesta(
        mensaje="Login exitoso",
        usuario=usuario_publico
    )


@router.post("/logout", response_model=TokenMensaje)
def logout(response: Response):
    """
    Cerrar sesión y eliminar cookie JWT.
    
    - Elimina: cookie access_token
    """
    response.delete_cookie("access_token")
    return {"mensaje": "Logout exitoso"}


@router.get("/me", response_model=UsuarioPublico)
def obtener_perfil(
    usuario_actual: Annotated[Usuario, Depends(obtener_usuario_activo)]
):
    """
    Obtener datos del usuario autenticado.
    
    - Requiere: autenticación activa
    - Retorna: datos públicos del usuario actual
    """
    return UsuarioPublico(
        id=usuario_actual.id,
        username=usuario_actual.username,
        email=usuario_actual.email,
        full_name=usuario_actual.full_name,
        role=usuario_actual.role,
        disabled=usuario_actual.disabled
    )
