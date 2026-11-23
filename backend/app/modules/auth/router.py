from fastapi import APIRouter, Depends, HTTPException, status, Response, Cookie
from fastapi.security import OAuth2PasswordRequestForm
from sqlmodel import Session
from .service import ServicioAuth
from .schemas import UsuarioRegistro, UsuarioPublico, TokenMensaje
from app.core.database import fabrica_sesiones
from app.core.deps import obtener_usuario_activo
from app.modules.usuarios.models import Usuario


router = APIRouter()


def obtener_servicio_auth(sesion: Session = Depends(lambda: fabrica_sesiones())) -> ServicioAuth:
    """Dependency para obtener el servicio de autenticación."""
    return ServicioAuth(sesion)


@router.post("/registro", response_model=UsuarioPublico, status_code=status.HTTP_201_CREATED)
def registrar_usuario(
    datos: UsuarioRegistro,
    servicio: ServicioAuth = Depends(obtener_servicio_auth)
):
    """
    Registrar un nuevo usuario con rol 'user'.
    
    - Requiere: username, email, password, full_name
    - Retorna: datos públicos del usuario creado
    - Errores: 409 si username o email ya existen
    """
    return servicio.registrar(datos)


@router.post("/token", response_model=TokenMensaje)
def login(
    response: Response,
    form_data: OAuth2PasswordRequestForm = Depends(),
    servicio: ServicioAuth = Depends(obtener_servicio_auth)
):
    """
    Autenticar usuario y establecer cookie JWT.
    
    - Requiere: username, password (formulario OAuth2)
    - Establece: cookie HttpOnly access_token
    - Errores: 401 credenciales inválidas, 400 cuenta desactivada
    """
    token = servicio.login(form_data.username, form_data.password)
    
    # Establecer cookie HttpOnly
    response.set_cookie(
        key="access_token",
        value=f"Bearer {token}",
        httponly=True,
        max_age=30 * 60,  # 30 minutos
        samesite="lax",
        secure=False  # Cambiar a True en producción con HTTPS
    )
    
    return {"mensaje": "Login exitoso"}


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
    usuario_actual: Usuario = Depends(obtener_usuario_activo)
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
