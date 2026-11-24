import logging
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from .core.config import configuracion
from .core.database import crear_tablas

# IMPORTANTE: Importar todos los modelos antes de crear las tablas
# para que SQLModel pueda resolver las relaciones
from .modules.usuarios.models import Usuario
from .modules.categorias.models import Categoria
from .modules.productos.models import Producto
from .modules.pedidos.models import Pedido, DetallePedido

# Importar routers
from .modules.auth.router import router as auth_router
from .modules.usuarios.router import router as usuarios_router
from .modules.categorias.router import router as categorias_router
from .modules.productos.router import router as productos_router
from .modules.pedidos.router import router as pedidos_router

# Configurar logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.StreamHandler()
    ]
)

logger = logging.getLogger(__name__)

app = FastAPI(
    title="Food Store API",
    description="API para el negocio de comidas Food Store",
    version="1.0.0",
)

@app.exception_handler(Exception)
async def exception_handler(request: Request, exc: Exception):
    """Manejador global de excepciones para logging."""
    logger.error(f"❌ ERROR NO CAPTURADO: {type(exc).__name__}: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": f"Error interno del servidor: {str(exc)}"},
    )


# Middleware para loggear todas las peticiones
@app.middleware("http")
async def log_peticiones(request: Request, call_next):
    logger.info(f"🔵 PETICIÓN RECIBIDA: {request.method} {request.url}")
    try:
        response = await call_next(request)
        logger.info(f"✅ RESPUESTA ENVIADA: {response.status_code}")
        return response
    except Exception as e:
        logger.error(f"❌ ERROR EN PETICIÓN: {type(e).__name__}: {str(e)}", exc_info=True)
        raise

# Middleware CORS con credenciales
logger.info(f"🌐 CORS configurado para origen: {configuracion.FRONTEND_ORIGIN}")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[configuracion.FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Incluir routers de módulos
app.include_router(auth_router, prefix="/api/v1/auth", tags=["Autenticación"])
app.include_router(usuarios_router, prefix="/api/v1/usuarios", tags=["Usuarios"])
app.include_router(categorias_router, prefix="/api/v1/categorias", tags=["Categorías"])
app.include_router(productos_router, prefix="/api/v1/productos", tags=["Productos"])
app.include_router(pedidos_router, prefix="/api/v1/pedidos", tags=["Pedidos"])


@app.on_event("startup")
def al_iniciar():
    """Crear tablas de la base de datos al iniciar la aplicación."""
    logger.info("🚀 Iniciando aplicación...")
    crear_tablas()
    logger.info("✅ Tablas creadas/verificadas")


@app.get("/")
def raiz():
    """Endpoint raíz."""
    logger.info("📍 Acceso al endpoint raíz")
    return {"mensaje": "Food Store API", "documentacion": "/docs"}


@app.get("/health")
def health_check():
    """Endpoint de verificación de salud."""
    logger.info("🏥 Health check solicitado")
    return {"status": "ok", "message": "Backend funcionando correctamente"}
