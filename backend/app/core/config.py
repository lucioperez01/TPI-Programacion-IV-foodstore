from pydantic_settings import BaseSettings


class Configuracion(BaseSettings):
    """Configuración de la aplicación leída desde .env."""
    
    # URL de conexión a la base de datos PostgreSQL
    DATABASE_URL: str
    
    # Clave secreta para firmar tokens JWT
    SECRET_KEY: str
    
    # Algoritmo de encriptación para JWT
    ALGORITHM: str = "HS256"
    
    # Tiempo de expiración del token en minutos
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # URL del frontend para CORS
    FRONTEND_ORIGIN: str

    class Config:
        env_file = ".env"


configuracion = Configuracion()
