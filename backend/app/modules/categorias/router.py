from fastapi import APIRouter, Depends, HTTPException, status
from .service import ServicioCategoria
from .unit_of_work import UnitOfWorkCategoria
from .schemas import CategoriaCrear, CategoriaActualizar, CategoriaLeer
from app.core.deps import requerir_roles


router = APIRouter()


def obtener_servicio_categoria() -> ServicioCategoria:
    """Dependency para obtener el servicio de categorías."""
    uow = UnitOfWorkCategoria()
    return ServicioCategoria(uow)


@router.post(
    "/",
    response_model=CategoriaLeer,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(requerir_roles(["admin"]))]
)
def crear_categoria(
    datos: CategoriaCrear,
    servicio: ServicioCategoria = Depends(obtener_servicio_categoria)
):
    """
    Crear una nueva categoría (solo admin).
    
    - Requiere: rol admin
    - Retorna: categoría creada
    - Errores: 409 si el nombre ya existe
    """
    return servicio.crear(datos)


@router.get("/", response_model=list[CategoriaLeer])
def obtener_todas_las_categorias(
    servicio: ServicioCategoria = Depends(obtener_servicio_categoria)
):
    """
    Obtener todas las categorías activas.
    
    - Público: accesible sin autenticación
    - Retorna: lista de categorías activas
    """
    return servicio.obtener_todas()


@router.get("/{id}", response_model=CategoriaLeer)
def obtener_categoria(
    id: int,
    servicio: ServicioCategoria = Depends(obtener_servicio_categoria)
):
    """
    Obtener una categoría por ID.
    
    - Público: accesible sin autenticación
    - Retorna: categoría encontrada
    - Errores: 404 si no existe o está inactiva
    """
    return servicio.obtener(id)


@router.put("/{id}", response_model=CategoriaLeer)
def actualizar_categoria(
    id: int,
    datos: CategoriaActualizar,
    servicio: ServicioCategoria = Depends(obtener_servicio_categoria)
):
    """
    Actualizar una categoría existente (solo admin).
    
    - Requiere: rol admin
    - Retorna: categoría actualizada
    - Errores: 404 si no existe, 409 si el nombre ya existe
    """
    return servicio.actualizar(id, datos)


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_categoria(
    id: int,
    servicio: ServicioCategoria = Depends(obtener_servicio_categoria)
):
    """
    Eliminar (baja lógica) una categoría (solo admin).
    
    - Requiere: rol admin
    - Retorna: 204 No Content
    - Errores: 404 si no existe o está inactiva
    """
    servicio.eliminar(id)
