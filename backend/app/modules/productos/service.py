from fastapi import HTTPException, status
from .unit_of_work import UnitOfWorkProducto
from .schemas import ProductoCrear, ProductoActualizar, ProductoStockActualizar, ProductoLeer
from .models import Producto


class ServicioProducto:
    """Servicio para gestión de productos."""
    
    def __init__(self, uow: UnitOfWorkProducto):
        self.uow = uow
    
    def crear(self, datos: ProductoCrear) -> ProductoLeer:
        """
        Crear un nuevo producto.
        
        Args:
            datos: Datos del producto a crear
        
        Returns:
            Producto creado
        
        Raises:
            HTTPException 404: Si la categoría no existe
        """
        with self.uow as uow:
            # Verificar que la categoría existe
            from app.modules.categorias.repositorio import RepositorioCategoria
            from app.modules.categorias.models import Categoria
            
            repo_categoria = RepositorioCategoria(uow.sesion, Categoria)
            categoria = repo_categoria.obtener_por_id(datos.categoria_id)
            
            if not categoria or not categoria.activo:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Categoría no encontrada"
                )
            
            # Crear nuevo producto
            nuevo_producto = Producto(
                categoria_id=datos.categoria_id,
                nombre=datos.nombre,
                descripcion=datos.descripcion,
                precio_base=datos.precio_base,
                imagen_url=datos.imagen_url,
                stock=datos.stock,
                disponible=datos.disponible,
                activo=True
            )
            
            uow.productos.agregar(nuevo_producto)
            
            return ProductoLeer(
                id=nuevo_producto.id,
                categoria_id=nuevo_producto.categoria_id,
                nombre=nuevo_producto.nombre,
                descripcion=nuevo_producto.descripcion,
                precio_base=nuevo_producto.precio_base,
                imagen_url=nuevo_producto.imagen_url,
                stock=nuevo_producto.stock,
                disponible=nuevo_producto.disponible,
                activo=nuevo_producto.activo
            )
    
    def obtener(self, id: int) -> ProductoLeer:
        """
        Obtener un producto por ID.
        
        Args:
            id: ID del producto
        
        Returns:
            Producto encontrado
        
        Raises:
            HTTPException 404: Si el producto no existe o está inactivo
        """
        with self.uow as uow:
            producto = uow.productos.obtener_por_id(id)
            
            if not producto or not producto.activo:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Producto no encontrado"
                )
            
            return ProductoLeer(
                id=producto.id,
                categoria_id=producto.categoria_id,
                nombre=producto.nombre,
                descripcion=producto.descripcion,
                precio_base=producto.precio_base,
                imagen_url=producto.imagen_url,
                stock=producto.stock,
                disponible=producto.disponible,
                activo=producto.activo
            )
    
    def buscar(
        self,
        nombre: str | None = None,
        categoria_id: int | None = None,
        disponible: bool | None = None,
        saltar: int = 0,
        limite: int = 20
    ) -> dict:
        """
        Buscar productos con filtros y paginación.
        
        Args:
            nombre: Filtro por nombre (búsqueda parcial)
            categoria_id: Filtro por ID de categoría
            disponible: Filtro por disponibilidad
            saltar: Número de registros a saltar
            limite: Número máximo de registros
        
        Returns:
            Diccionario con total y lista de productos
        """
        with self.uow as uow:
            productos, total = uow.productos.buscar(
                nombre=nombre,
                categoria_id=categoria_id,
                disponible=disponible,
                saltar=saltar,
                limite=limite
            )
            
            items = [
                ProductoLeer(
                    id=p.id,
                    categoria_id=p.categoria_id,
                    nombre=p.nombre,
                    descripcion=p.descripcion,
                    precio_base=p.precio_base,
                    imagen_url=p.imagen_url,
                    stock=p.stock,
                    disponible=p.disponible,
                    activo=p.activo
                )
                for p in productos
            ]
            
            return {"total": total, "items": items}
    
    def actualizar(self, id: int, datos: ProductoActualizar) -> ProductoLeer:
        """
        Actualizar un producto existente.
        
        Args:
            id: ID del producto a actualizar
            datos: Datos a actualizar
        
        Returns:
            Producto actualizado
        
        Raises:
            HTTPException 404: Si el producto no existe o está inactivo
        """
        with self.uow as uow:
            producto = uow.productos.obtener_por_id(id)
            
            if not producto or not producto.activo:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Producto no encontrado"
                )
            
            # Si se actualiza la categoría, verificar que existe
            if datos.categoria_id is not None:
                from app.modules.categorias.repositorio import RepositorioCategoria
                from app.modules.categorias.models import Categoria
                
                repo_categoria = RepositorioCategoria(uow.sesion, Categoria)
                categoria = repo_categoria.obtener_por_id(datos.categoria_id)
                
                if not categoria or not categoria.activo:
                    raise HTTPException(
                        status_code=status.HTTP_404_NOT_FOUND,
                        detail="Categoría no encontrada"
                    )
            
            # Actualizar campos
            if datos.categoria_id is not None:
                producto.categoria_id = datos.categoria_id
            if datos.nombre is not None:
                producto.nombre = datos.nombre
            if datos.descripcion is not None:
                producto.descripcion = datos.descripcion
            if datos.precio_base is not None:
                producto.precio_base = datos.precio_base
            if datos.imagen_url is not None:
                producto.imagen_url = datos.imagen_url
            if datos.stock is not None:
                producto.stock = datos.stock
            if datos.disponible is not None:
                producto.disponible = datos.disponible
            
            uow.productos.agregar(producto)
            
            return ProductoLeer(
                id=producto.id,
                categoria_id=producto.categoria_id,
                nombre=producto.nombre,
                descripcion=producto.descripcion,
                precio_base=producto.precio_base,
                imagen_url=producto.imagen_url,
                stock=producto.stock,
                disponible=producto.disponible,
                activo=producto.activo
            )
    
    def actualizar_stock(self, id: int, datos: ProductoStockActualizar) -> ProductoLeer:
        """
        Actualizar solo el stock de un producto.
        
        Args:
            id: ID del producto
            datos: Datos de stock a actualizar
        
        Returns:
            Producto actualizado
        
        Raises:
            HTTPException 404: Si el producto no existe o está inactivo
        """
        with self.uow as uow:
            producto = uow.productos.obtener_por_id(id)
            
            if not producto or not producto.activo:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Producto no encontrado"
                )
            
            producto.stock = datos.stock
            if datos.disponible is not None:
                producto.disponible = datos.disponible
            
            uow.productos.agregar(producto)
            
            return ProductoLeer(
                id=producto.id,
                categoria_id=producto.categoria_id,
                nombre=producto.nombre,
                descripcion=producto.descripcion,
                precio_base=producto.precio_base,
                imagen_url=producto.imagen_url,
                stock=producto.stock,
                disponible=producto.disponible,
                activo=producto.activo
            )
    
    def eliminar(self, id: int) -> None:
        """
        Eliminar (baja lógica) un producto.
        
        Args:
            id: ID del producto a eliminar
        
        Raises:
            HTTPException 404: Si el producto no existe o está inactivo
        """
        with self.uow as uow:
            producto = uow.productos.obtener_por_id(id)
            
            if not producto or not producto.activo:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Producto no encontrado"
                )
            
            # Baja lógica
            producto.activo = False
            uow.productos.agregar(producto)
