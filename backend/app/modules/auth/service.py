import logging
from fastapi import HTTPException, status
from sqlmodel import Session, select

from app.core.seguridad import crear_token_acceso, hash_contrasena, verificar_contrasena
from app.modules.usuarios.models import Usuario

from .schemas import UsuarioPublico, UsuarioRegistro

# Configurar logging
logger = logging.getLogger(__name__)
logger.setLevel(logging.DEBUG)

# Crear handler para consola
if not logger.handlers:
    handler = logging.StreamHandler()
    handler.setLevel(logging.DEBUG)
    formatter = logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s')
    handler.setFormatter(formatter)
    logger.addHandler(handler)


class ServicioAuth:
    """Servicio de autenticación y autorización."""
    
    def __init__(self, sesion: Session):
        self.sesion = sesion
    
    def registrar(self, datos: UsuarioRegistro) -> UsuarioPublico:
        """
        Registrar un nuevo usuario con rol 'user'.
        
        Args:
            datos: Datos del usuario a registrar
        
        Returns:
            Usuario público creado
        
        Raises:
            HTTPException 409: Si el username o email ya existen
        """
        # Verificar si el username ya existe
        sentencia = select(Usuario).where(Usuario.username == datos.username)
        usuario_existente = self.sesion.exec(sentencia).first()
        
        if usuario_existente:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="El nombre de usuario ya está registrado"
            )
        
        # Verificar si el email ya existe
        sentencia = select(Usuario).where(Usuario.email == datos.email)
        usuario_existente = self.sesion.exec(sentencia).first()
        
        if usuario_existente:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="El email ya está registrado"
            )
        
        # Crear nuevo usuario con rol 'user'
        nuevo_usuario = Usuario(
            username=datos.username,
            email=datos.email,
            full_name=datos.full_name,
            hashed_password=hash_contrasena(datos.password),
            role="user",
            disabled=False
        )
        
        self.sesion.add(nuevo_usuario)
        self.sesion.commit()
        self.sesion.refresh(nuevo_usuario)
        
        return UsuarioPublico(
            id=nuevo_usuario.id,
            username=nuevo_usuario.username,
            email=nuevo_usuario.email,
            full_name=nuevo_usuario.full_name,
            role=nuevo_usuario.role,
            disabled=nuevo_usuario.disabled
        )
    
    def login(self, username: str, password: str) -> str:
        """
        Autenticar usuario y generar token JWT.
        
        Args:
            username: Nombre de usuario
            password: Contraseña en texto plano
        
        Returns:
            Token JWT de acceso
        
        Raises:
            HTTPException 401: Si las credenciales son inválidas
            HTTPException 400: Si la cuenta está desactivada
        """
        logger.info(f"Intento de login para usuario: {username}")
        
        # Buscar usuario por username
        sentencia = select(Usuario).where(Usuario.username == username)
        logger.debug(f"Ejecutando consulta SQL: {sentencia}")
        
        try:
            usuario = self.sesion.exec(sentencia).first()
            logger.info(f"Usuario encontrado: {usuario is not None}")
            
            if usuario:
                logger.debug(f"Usuario ID: {usuario.id}, Username: {usuario.username}, Disabled: {usuario.disabled}")
        except Exception as e:
            logger.error(f"Error al ejecutar consulta SQL: {e}")
            raise
        
        if not usuario:
            logger.warning(f"Usuario '{username}' no encontrado en la base de datos")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Credenciales inválidas",
                headers={"WWW-Authenticate": "Bearer"}
            )
        
        if not verificar_contrasena(password, usuario.hashed_password):
            logger.warning(f"Contraseña incorrecta para usuario: {username}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Credenciales inválidas",
                headers={"WWW-Authenticate": "Bearer"}
            )
        
        logger.info(f"Contraseña verificada correctamente para usuario: {username}")
        
        # Verificar si la cuenta está desactivada
        if usuario.disabled:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cuenta de usuario desactivada"
            )
        
        # Generar token JWT
        token_acceso = crear_token_acceso(datos={"sub": usuario.username})
        
        return token_acceso
    
    def obtener_perfil(self, usuario: Usuario) -> UsuarioPublico:
        """
        Obtener datos públicos del usuario actual.
        
        Args:
            usuario: Usuario autenticado
        
        Returns:
            Datos públicos del usuario
        """
        return UsuarioPublico(
            id=usuario.id,
            username=usuario.username,
            email=usuario.email,
            full_name=usuario.full_name,
            role=usuario.role,
            disabled=usuario.disabled
        )
    
    def obtener_usuario_por_username(self, username: str) -> UsuarioPublico:
        """
        Obtener datos públicos de un usuario por su username.
        
        Args:
            username: Nombre de usuario
        
        Returns:
            Datos públicos del usuario
        
        Raises:
            HTTPException 404: Si el usuario no existe
        """
        sentencia = select(Usuario).where(Usuario.username == username)
        usuario = self.sesion.exec(sentencia).first()
        
        if not usuario:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Usuario no encontrado"
            )
        
        return UsuarioPublico(
            id=usuario.id,
            username=usuario.username,
            email=usuario.email,
            full_name=usuario.full_name,
            role=usuario.role,
            disabled=usuario.disabled
        )
