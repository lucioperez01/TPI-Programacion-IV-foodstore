from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .core.config import configuracion
from .core.database import crear_tablas
from .modules.auth.router import router as auth_router
from .modules.categorias.router import router as categorias_router
from .modules.productos.router import router as productos_router
from .modules.pedidos.router import router as pedidos_router

app = FastAPI(
    title="Food Store API",
    description="API para el negocio de comidas Food Store",
    version="1.0.0",
)

# Middleware CORS con credenciales
app.add_middleware(
    CORSMiddleware,
    allow_origins=[configuracion.FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Incluir routers de módulos
app.include_router(auth_router, prefix="/api/v1/auth", tags=["Autenticación"])
app.include_router(categorias_router, prefix="/api/v1/categorias", tags=["Categorías"])
app.include_router(productos_router, prefix="/api/v1/productos", tags=["Productos"])
app.include_router(pedidos_router, prefix="/api/v1/pedidos", tags=["Pedidos"])


@app.on_event("startup")
def al_iniciar():
    """Crear tablas de la base de datos al iniciar la aplicación."""
    crear_tablas()


@app.get("/")
def raiz():
    """Endpoint raíz."""
    return {"mensaje": "Food Store API", "documentacion": "/docs"}
