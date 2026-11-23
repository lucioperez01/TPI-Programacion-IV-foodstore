from fastapi import HTTPException, status
from .unit_of_work import UnitOfWorkCategoria
from .schemas import CategoriaCrear, CategoriaActualizar, CategoriaLeer
from .models import Categoria


class ServicioCategoria:
    """Servicio para gestión de categorías."""
    
    def __init__(self, uow: UnitOfWorkCategoria):
        self.uow = uow
    
    def crear(self, datos: CategoriaCrear) -> CategoriaLeer:
        """
        Crear una nueva categoría.
        
        Args:
            datos: Datos de la categoría a crear
        
        Returns:
            Categoría creada
        
        Raises:
            HTTPException 409: Si el nombre ya existe
        """
        with self.uow as uow:
            # Verificar si el nombre ya existe
            categoria_existente = uow.categorias.obtener_por_nombre(datos.nombre)
            
            if categoria_existente:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Ya existe una categoría con ese nombre"
                )
            
            # Crear nueva categoría
            nueva_categoria = Categoria(
                nombre=datos.nombre,
                descripcion=datos.descripcion,
                activo=True
            )
            
            uow.categorias.agregar(nueva_categoria)
            
            return CategoriaLeer(
                id=nueva_categoria.id,
                nombre=nueva_categoria.nombre,
                descripcion=nueva_categoria.descripcion,
                activo=nueva_categoria.activo
            )
    
    def obtener(self, id: int) -> CategoriaLeer:
        """
        Obtener una categoría por ID.
        
        Args:
            id: ID de la categoría
        
        Returns:
            Categoría encontrada
        
        Raises:
            HTTPException 404: Si la categoría no existe o está inactiva
        """
        with self.uow as uow:
            categoria = uow.categorias.obtener_por_id(id)
            
            if not categoria or not categoria.activo:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Categoría no encontrada"
                )
            
            return CategoriaLeer(
                id=categoria.id,
                nombre=categoria.nombre,
                descripcion=categoria.descripcion,
                activo=categoria.activo
            )
    
    def obtener_todas(self) -> list[CategoriaLeer]:
        """
        Obtener todas las categorías activas.
        
        Returns:
            Lista de categorías activas
        """
        with self.uow as uow:
            categorias = uow.categorias.obtener_todos()
            
            # Filtrar solo las activas
            categorias_activas = [c for c in categorias if c.activo]
            
            return [
                CategoriaLeer(
                    id=c.id,
                    nombre=c.nombre,
                    descripcion=c.descripcion,
                    activo=c.activo
                )
                for c in categorias_activas
            ]
    
    def actualizar(self, id: int, datos: CategoriaActualizar) -> CategoriaLeer:
        """
        Actualizar una categoría existente.
        
        Args:
            id: ID de la categoría a actualizar
            datos: Datos a actualizar
        
        Returns:
            Categoría actualizada
        
        Raises:
            HTTPException 404: Si la categoría no existe o está inactiva
            HTTPException 409: Si el nuevo nombre ya existe
        """
        with self.uow as uow:
            categoria = uow.categorias.obtener_por_id(id)
            
            if not categoria or not categoria.activo:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Categoría no encontrada"
                )
            
            # Verificar si el nuevo nombre ya existe (si se está actualizando)
            if datos.nombre and datos.nombre != categoria.nombre:
                categoria_existente = uow.categorias.obtener_por_nombre(datos.nombre)
                
                if categoria_existente and categoria_existente.activo:
                    raise HTTPException(
                        status_code=status.HTTP_409_CONFLICT,
                        detail="Ya existe una categoría con ese nombre"
                    )
            
            # Actualizar campos
            if datos.nombre is not None:
                categoria.nombre = datos.nombre
            if datos.descripcion is not None:
                categoria.descripcion = datos.descripcion
            
            uow.categorias.agregar(categoria)
            
            return CategoriaLeer(
                id=categoria.id,
                nombre=categoria.nombre,
                descripcion=categoria.descripcion,
                activo=categoria.activo
            )
    
    def eliminar(self, id: int) -> None:
        """
        Eliminar (baja lógica) una categoría.
        
        Args:
            id: ID de la categoría a eliminar
        
        Raises:
            HTTPException 404: Si la categoría no existe o está inactiva
        """
        with self.uow as uow:
            categoria = uow.categorias.obtener_por_id(id)
            
            if not categoria or not categoria.activo:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Categoría no encontrada"
                )
            
            # Baja lógica
            categoria.activo = False
            uow.categorias.agregar(categoria)
