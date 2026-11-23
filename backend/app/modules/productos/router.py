from fastapi import APIRouter, Depends, HTTPException, status, Query
from .service import ServicioProducto
from .unit_of_work import UnitOfWorkProducto
from .schemas import ProductoCrear, ProductoActualizar, ProductoStockActualizar, ProductoLeer, RespuestaPaginada
from app.core.deps import requerir_roles


router = APIRouter()


def obtener_servicio_producto() -> ServicioProducto:
    """Dependency para obtener el servicio de productos."""
    uow = UnitOfWorkProducto()
    return ServicioProducto(uow)


@router.post(
    "/",
    response_model=ProductoLeer,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(requerir_roles(["admin"]))]
)
def crear_producto(
    datos: ProductoCrear,
    servicio: ServicioProducto = Depends(obtener_servicio_producto)
):
    """
    Crear un nuevo producto (solo admin).
    
    - Requiere: rol admin
    - Retorna: producto creado
    - Errores: 404 si la categoría no existe
    """
    return servicio.crear(datos)


@router.get("/", response_model=RespuestaPaginada)
def buscar_productos(
    nombre: str | None = Query(None, description="Filtro por nombre (búsqueda parcial)"),
    categoria_id: int | None = Query(None, description="Filtro por ID de categoría"),
    disponible: bool | None = Query(None, description="Filtro por disponibilidad"),
    saltar: int = Query(0, ge=0, description="Número de registros a saltar"),
    limite: int = Query(20, ge=1, le=100, description="Número máximo de registros"),
    servicio: ServicioProducto = Depends(obtener_servicio_producto)
):
    """
    Buscar productos con filtros y paginación.
    
    - Público: accesible sin autenticación
    - Retorna: lista paginada de productos
    """
    return servicio.buscar(
        nombre=nombre,
        categoria_id=categoria_id,
        disponible=disponible,
        saltar=saltar,
        limite=limite
    )


@router.get("/{id}", response_model=ProductoLeer)
def obtener_producto(
    id: int,
    servicio: ServicioProducto = Depends(obtener_servicio_producto)
):
    """
    Obtener un producto por ID.
    
    - Público: accesible sin autenticación
    - Retorna: producto encontrado
    - Errores: 404 si no existe o está inactivo
    """
    return servicio.obtener(id)


@router.put("/{id}", response_model=ProductoLeer)
def actualizar_producto(
    id: int,
    datos: ProductoActualizar,
    servicio: ServicioProducto = Depends(obtener_servicio_producto)
):
    """
    Actualizar un producto existente (solo admin).
    
    - Requiere: rol admin
    - Retorna: producto actualizado
    - Errores: 404 si no existe
    """
    return servicio.actualizar(id, datos)


@router.patch("/{id}/stock", response_model=ProductoLeer)
def actualizar_stock_producto(
    id: int,
    datos: ProductoStockActualizar,
    servicio: ServicioProducto = Depends(obtener_servicio_producto)
):
    """
    Actualizar solo el stock de un producto (solo admin).
    
    - Requiere: rol admin
    - Retorna: producto actualizado
    - Errores: 404 si no existe
    """
    return servicio.actualizar_stock(id, datos)


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_producto(
    id: int,
    servicio: ServicioProducto = Depends(obtener_servicio_producto)
):
    """
    Eliminar (baja lógica) un producto (solo admin).
    
    - Requiere: rol admin
    - Retorna: 204 No Content
    - Errores: 404 si no existe o está inactivo
    """
    servicio.eliminar(id)
