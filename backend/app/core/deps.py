import logging
from fastapi import Depends, HTTPException, status, Cookie
from fastapi.security import OAuth2PasswordBearer
from sqlmodel import Session, select
from typing import Optional
from .database import fabrica_sesiones
from .seguridad import decodificar_token_acceso
from app.modules.usuarios.models import Usuario


# Esquema OAuth2 para obtener el token del formulario de login
# Note: tokenUrl no se usa realmente porque el token viaja en cookie
oauth2_esquema = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/token", auto_error=False)


def obtener_usuario_actual(
    access_token: Optional[str] = Cookie(None, alias="access_token"),
    sesion: Session = Depends(fabrica_sesiones)
) -> Usuario:
    """
    Obtener el usuario actual desde la cookie de acceso.
    
    Args:
        access_token: Token JWT desde la cookie HttpOnly
        sesion: Sesión de base de datos
    
    Returns:
        Usuario actual autenticado
    
    Raises:
        HTTPException 401: Si no hay token o es inválido
    """
    logger = logging.getLogger(__name__)
    logger.info(f"🔍 Cookie 'access_token' recibida: {access_token is not None}")
    
    credenciales_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Credenciales de autenticación inválidas",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    if not access_token:
        logger.warning("❌ No hay cookie de acceso")
        raise credenciales_exception
    
    # Extraer el token del prefijo "Bearer " si existe
    if access_token.startswith("Bearer "):
        access_token = access_token[7:]
    
    # Decodificar token
    payload = decodificar_token_acceso(access_token)
    if payload is None:
        logger.error("❌ Token inválido o expirado")
        raise credenciales_exception
    
    username: Optional[str] = payload.get("sub")
    if username is None:
        logger.error("❌ Token no contiene username")
        raise credenciales_exception
    
    # Buscar usuario en la base de datos
    sentencia = select(Usuario).where(Usuario.username == username)
    usuario = sesion.exec(sentencia).first()
    
    if usuario is None:
        logger.error(f"❌ Usuario '{username}' no encontrado en la base de datos")
        raise credenciales_exception
    
    logger.info(f"✅ Usuario autenticado: {username}")
    return usuario


def obtener_usuario_activo(
    usuario_actual: Usuario = Depends(obtener_usuario_actual)
) -> Usuario:
    """
    Verificar que el usuario actual esté activo (no deshabilitado).
    
    Args:
        usuario_actual: Usuario actual desde obtener_usuario_actual
    
    Returns:
        Usuario activo
    
    Raises:
        HTTPException 400: Si la cuenta está desactivada
    """
    if usuario_actual.disabled:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cuenta de usuario desactivada"
        )
    return usuario_actual


def requerir_roles(roles: list[str]):
    """
    Dependencia factory para requerir roles específicos.
    
    Args:
        roles: Lista de roles permitidos
    
    Returns:
        Dependencia que verifica el rol del usuario
    
    Raises:
        HTTPException 403: Si el usuario no tiene el rol requerido
    """
    def verificador_rol(
        usuario_actual: Usuario = Depends(obtener_usuario_activo)
    ) -> Usuario:
        if usuario_actual.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No tienes permisos para realizar esta acción"
            )
        return usuario_actual
    
    return verificador_rol
