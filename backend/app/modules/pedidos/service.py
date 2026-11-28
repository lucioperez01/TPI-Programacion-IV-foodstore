from datetime import datetime, timezone
from fastapi import HTTPException, status
from .unit_of_work import UnitOfWorkPedido
from .schemas import (
    PedidoCrear, 
    PedidoLeer, 
    DetallePedidoLeer,
    CambioEstadoPedido,
    ResumenPedidos
)
from .models import Pedido, DetallePedido
from app.modules.usuarios.models import Usuario


# Máquina de estados: define las transiciones válidas
TRANSICIONES_VALIDAS = {
    "PENDIENTE": ["EN_PREPARACION", "CANCELADO"],
    "EN_PREPARACION": ["ENTREGADO", "CANCELADO"],
    "ENTREGADO": [],  # Estado terminal
    "CANCELADO": []   # Estado terminal
}


class ServicioPedido:
    """Servicio para gestión de pedidos con reglas de negocio."""
    
    def __init__(self, uow: UnitOfWorkPedido):
        self.uow = uow
    
    def crear(self, datos: PedidoCrear, usuario: Usuario) -> PedidoLeer:
        """
        Crear un nuevo pedido con descuento de stock.
        
        Reglas de negocio:
        - RN-01: Todo debe ocurrir en una sola transacción
        - RN-05: Las líneas copian nombre y precio (inmutables)
        - RN-06: Validar forma_pago y direccion_entrega
        
        Args:
            datos: Datos del pedido a crear
            usuario: Usuario que crea el pedido
        
        Returns:
            Pedido creado
        
        Raises:
            HTTPException 400: Si no hay stock suficiente o producto no disponible
            HTTPException 404: Si un producto no existe
        """
        with self.uow as uow:
            # Crear pedido
            nuevo_pedido = Pedido(
                usuario_id=usuario.id,
                estado="PENDIENTE",
                forma_pago=datos.forma_pago,
                direccion_entrega=datos.direccion_entrega,
                notas=datos.notas,
                total=0.0,
                created_at=datetime.now(timezone.utc),
                updated_at=datetime.now(timezone.utc)
            )
            uow.pedidos.agregar(nuevo_pedido)
            
            total_pedido = 0.0
            detalles = []
            
            # Procesar cada item
            for item in datos.items:
                # Obtener producto
                producto = uow.productos.obtener_por_id(item.producto_id)
                
                if not producto or not producto.activo:
                    raise HTTPException(
                        status_code=status.HTTP_404_NOT_FOUND,
                        detail=f"Producto {item.producto_id} no encontrado"
                    )
                
                if not producto.disponible:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=f"Producto {producto.nombre} no está disponible"
                    )
                
                # Verificar stock
                if producto.stock < item.cantidad:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=f"Stock insuficiente para {producto.nombre}. "
                               f"Disponible: {producto.stock}, solicitado: {item.cantidad}"
                    )
                
                # Descontar stock
                producto.stock -= item.cantidad
                uow.productos.agregar(producto)
                
                # Calcular subtotal
                subtotal = producto.precio_base * item.cantidad
                total_pedido += subtotal
                
                # Crear detalle con copia de nombre y precio (RN-05)
                detalle = DetallePedido(
                    pedido_id=nuevo_pedido.id,
                    producto_id=producto.id,
                    cantidad=item.cantidad,
                    nombre_producto=producto.nombre,  # Copia inmutable
                    precio_unitario=producto.precio_base,  # Copia inmutable
                    subtotal=subtotal
                )
                uow.pedidos.sesion.add(detalle)
                detalles.append(detalle)
            
            # Actualizar total del pedido
            nuevo_pedido.total = total_pedido
            uow.pedidos.agregar(nuevo_pedido)
            
            # Convertir a schema de respuesta
            detalles_response = [
                DetallePedidoLeer(
                    id=d.id,
                    pedido_id=d.pedido_id,
                    producto_id=d.producto_id,
                    cantidad=d.cantidad,
                    nombre_producto=d.nombre_producto,
                    precio_unitario=d.precio_unitario,
                    subtotal=d.subtotal
                )
                for d in detalles
            ]
            
            return PedidoLeer(
                id=nuevo_pedido.id,
                usuario_id=nuevo_pedido.usuario_id,
                estado=nuevo_pedido.estado,
                forma_pago=nuevo_pedido.forma_pago,
                direccion_entrega=nuevo_pedido.direccion_entrega,
                notas=nuevo_pedido.notas,
                total=nuevo_pedido.total,
                created_at=nuevo_pedido.created_at,
                updated_at=nuevo_pedido.updated_at,
                items=detalles_response
            )
    
    def obtener(self, id: int, usuario: Usuario, es_admin: bool) -> PedidoLeer:
        """
        Obtener un pedido por ID.
        
        Reglas de negocio:
        - RN-04: Cliente solo puede ver sus propios pedidos
        
        Args:
            id: ID del pedido
            usuario: Usuario que solicita el pedido
            es_admin: Si el usuario es admin
        
        Returns:
            Pedido encontrado
        
        Raises:
            HTTPException 404: Si el pedido no existe
            HTTPException 403: Si el usuario no tiene permiso
        """
        with self.uow as uow:
            pedido = uow.pedidos.obtener_por_id(id)
            
            if not pedido:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Pedido no encontrado"
                )
            
            # Verificar permisos (RN-04)
            if not es_admin and pedido.usuario_id != usuario.id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="No tienes permiso para ver este pedido"
                )
            
            # Convertir a schema de respuesta
            detalles_response = [
                DetallePedidoLeer(
                    id=d.id,
                    pedido_id=d.pedido_id,
                    producto_id=d.producto_id,
                    cantidad=d.cantidad,
                    nombre_producto=d.nombre_producto,
                    precio_unitario=d.precio_unitario,
                    subtotal=d.subtotal
                )
                for d in pedido.items
            ]
            
            return PedidoLeer(
                id=pedido.id,
                usuario_id=pedido.usuario_id,
                estado=pedido.estado,
                forma_pago=pedido.forma_pago,
                direccion_entrega=pedido.direccion_entrega,
                notas=pedido.notas,
                total=pedido.total,
                created_at=pedido.created_at,
                updated_at=pedido.updated_at,
                items=detalles_response
            )
    
    def listar_por_usuario(
        self,
        usuario: Usuario,
        saltar: int = 0,
        limite: int = 20
    ) -> dict:
        """
        Listar pedidos de un usuario con paginación.
        
        Args:
            usuario: Usuario propietario de los pedidos
            saltar: Número de registros a saltar
            limite: Número máximo de registros
        
        Returns:
            Diccionario con total y lista de pedidos
        """
        with self.uow as uow:
            pedidos, total = uow.pedidos.listar_por_usuario(
                usuario_id=usuario.id,
                saltar=saltar,
                limite=limite
            )
            
            items = []
            for pedido in pedidos:
                detalles_response = [
                    DetallePedidoLeer(
                        id=d.id,
                        pedido_id=d.pedido_id,
                        producto_id=d.producto_id,
                        cantidad=d.cantidad,
                        nombre_producto=d.nombre_producto,
                        precio_unitario=d.precio_unitario,
                        subtotal=d.subtotal
                    )
                    for d in pedido.items
                ]
                
                items.append(PedidoLeer(
                    id=pedido.id,
                    usuario_id=pedido.usuario_id,
                    estado=pedido.estado,
                    forma_pago=pedido.forma_pago,
                    direccion_entrega=pedido.direccion_entrega,
                    notas=pedido.notas,
                    total=pedido.total,
                    created_at=pedido.created_at,
                    updated_at=pedido.updated_at,
                    items=detalles_response
                ))
            
            return {"total": total, "items": items}
    
    def listar_todos(
        self,
        estado: str | None = None,
        saltar: int = 0,
        limite: int = 20
    ) -> dict:
        """
        Listar todos los pedidos con filtro opcional por estado (solo admin).
        
        Args:
            estado: Filtro por estado (opcional)
            saltar: Número de registros a saltar
            limite: Número máximo de registros
        
        Returns:
            Diccionario con total y lista de pedidos
        """
        with self.uow as uow:
            pedidos, total = uow.pedidos.listar_todos(
                estado=estado,
                saltar=saltar,
                limite=limite
            )
            
            items = []
            for pedido in pedidos:
                detalles_response = [
                    DetallePedidoLeer(
                        id=d.id,
                        pedido_id=d.pedido_id,
                        producto_id=d.producto_id,
                        cantidad=d.cantidad,
                        nombre_producto=d.nombre_producto,
                        precio_unitario=d.precio_unitario,
                        subtotal=d.subtotal
                    )
                    for d in pedido.items
                ]
                
                items.append(PedidoLeer(
                    id=pedido.id,
                    usuario_id=pedido.usuario_id,
                    estado=pedido.estado,
                    forma_pago=pedido.forma_pago,
                    direccion_entrega=pedido.direccion_entrega,
                    notas=pedido.notas,
                    total=pedido.total,
                    created_at=pedido.created_at,
                    updated_at=pedido.updated_at,
                    items=detalles_response
                ))
            
            return {"total": total, "items": items}
    
    def cambiar_estado(
        self,
        id: int,
        datos: CambioEstadoPedido,
        usuario: Usuario,
        es_admin: bool
    ) -> PedidoLeer:
        """
        Cambiar el estado de un pedido.
        
        Reglas de negocio:
        - RN-02: Validar transiciones de estado
        - RN-03: Restituir stock si se cancela
        - RN-04: Cliente solo puede cancelar desde PENDIENTE
        
        Args:
            id: ID del pedido
            datos: Nuevo estado
            usuario: Usuario que realiza el cambio
            es_admin: Si el usuario es admin
        
        Returns:
            Pedido actualizado
        
        Raises:
            HTTPException 404: Si el pedido no existe
            HTTPException 400: Si la transición no es válida
            HTTPException 403: Si el usuario no tiene permiso
        """
        with self.uow as uow:
            pedido = uow.pedidos.obtener_por_id(id)
            
            if not pedido:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Pedido no encontrado"
                )
            
            # Verificar permisos (RN-04)
            if not es_admin:
                # Cliente solo puede cancelar sus propios pedidos
                if pedido.usuario_id != usuario.id:
                    raise HTTPException(
                        status_code=status.HTTP_403_FORBIDDEN,
                        detail="No tienes permiso para modificar este pedido"
                    )
                
                # Cliente solo puede cancelar desde PENDIENTE
                if datos.estado != "CANCELADO":
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail="Solo puedes cancelar tus pedidos"
                    )
                
                if pedido.estado != "PENDIENTE":
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail="Solo puedes cancelar pedidos en estado PENDIENTE"
                    )
            
            # Validar transición (RN-02)
            transiciones_permitidas = TRANSICIONES_VALIDAS.get(pedido.estado, [])
            
            if datos.estado not in transiciones_permitidas:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Transición de estado inválida: {pedido.estado} -> {datos.estado}"
                )
            
            # Restituir stock si se cancela (RN-03)
            if datos.estado == "CANCELADO":
                for detalle in pedido.items:
                    producto = uow.productos.obtener_por_id(detalle.producto_id)
                    if producto:
                        producto.stock += detalle.cantidad
                        uow.productos.agregar(producto)
            
            # Actualizar estado
            pedido.estado = datos.estado
            pedido.updated_at = datetime.now(timezone.utc)
            uow.pedidos.agregar(pedido)
            
            # Convertir a schema de respuesta
            detalles_response = [
                DetallePedidoLeer(
                    id=d.id,
                    pedido_id=d.pedido_id,
                    producto_id=d.producto_id,
                    cantidad=d.cantidad,
                    nombre_producto=d.nombre_producto,
                    precio_unitario=d.precio_unitario,
                    subtotal=d.subtotal
                )
                for d in pedido.items
            ]
            
            return PedidoLeer(
                id=pedido.id,
                usuario_id=pedido.usuario_id,
                estado=pedido.estado,
                forma_pago=pedido.forma_pago,
                direccion_entrega=pedido.direccion_entrega,
                notas=pedido.notas,
                total=pedido.total,
                created_at=pedido.created_at,
                updated_at=pedido.updated_at,
                items=detalles_response
            )
    
    def obtener_resumen(self) -> ResumenPedidos:
        """
        Obtener resumen de pedidos (solo admin).
        
        Returns:
            Resumen con conteo por estado, ingresos y pedidos de hoy
        """
        with self.uow as uow:
            conteo_por_estado = uow.pedidos.contar_por_estado()
            ingresos_entregados = uow.pedidos.sumar_total_por_estado("ENTREGADO")
            pedidos_hoy = uow.pedidos.contar_pedidos_hoy()
            
            return ResumenPedidos(
                pedidos_hoy=pedidos_hoy,
                pendientes=conteo_por_estado.get("PENDIENTE", 0),
                en_preparacion=conteo_por_estado.get("EN_PREPARACION", 0),
                entregados=conteo_por_estado.get("ENTREGADO", 0),
                cancelados=conteo_por_estado.get("CANCELADO", 0),
                ingresos_entregados=ingresos_entregados
            )
