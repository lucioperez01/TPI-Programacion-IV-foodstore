from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from .config import configuracion

# Contexto de hash de contraseñas con bcrypt
contexto_pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")


def verificar_contrasena(contrasena_plana: str, contrasena_hash: str) -> bool:
    """Verificar si una contraseña plana coincide con su hash."""
    return contexto_pwd.verify(contrasena_plana, contrasena_hash)


def hash_contrasena(contrasena: str) -> str:
    """Generar hash de una contraseña."""
    return contexto_pwd.hash(contrasena)


def crear_token_acceso(datos: dict, expira_delta: Optional[timedelta] = None) -> str:
    """
    Crear un token JWT de acceso.
    
    Args:
        datos: Diccionario con los datos a incluir en el token
        expira_delta: Tiempo de expiración personalizado (opcional)
    
    Returns:
        Token JWT codificado
    """
    datos_a_codificar = datos.copy()
    
    if expira_delta:
        expiracion = datetime.utcnow() + expira_delta
    else:
        expiracion = datetime.utcnow() + timedelta(
            minutes=configuracion.ACCESS_TOKEN_EXPIRE_MINUTES
        )
    
    datos_a_codificar.update({"exp": expiracion})
    token_codificado = jwt.encode(
        datos_a_codificar,
        configuracion.SECRET_KEY,
        algorithm=configuracion.ALGORITHM
    )
    return token_codificado


def decodificar_token_acceso(token: str) -> Optional[dict]:
    """
    Decodificar y validar un token JWT.
    
    Args:
        token: Token JWT a decodificar
    
    Returns:
        Diccionario con los datos del token o None si es inválido
    """
    try:
        payload = jwt.decode(
            token,
            configuracion.SECRET_KEY,
            algorithms=[configuracion.ALGORITHM]
        )
        return payload
    except JWTError:
        return None
