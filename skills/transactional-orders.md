---
name: transactional-orders
description: "Trigger: transactional orders, state machine, stock deduction, stock restitution, order creation, order cancellation. Implement complete order flow with RN-01 to RN-06 for Food Store."
license: Apache-2.0
metadata:
  author: food-store-tpi
  version: "1.0"
---

# Transactional Orders with State Machine

Implement order creation, state transitions, and stock management with full transactional consistency.

## Activation Contract

Use when:
- Implementing order creation (RN-01)
- Implementing state transitions (RN-02)
- Implementing order cancellation with stock restitution (RN-03)
- Implementing ownership validation (RN-04)
- Implementing line immutability (RN-05)
- Implementing order data validation (RN-06)

## Hard Rules

- Order creation is atomic: all or nothing (RN-01)
- Stock deduction happens in same transaction as order creation
- Stock restitution happens in same transaction as cancellation
- State machine transitions validated before modification (RN-02)
- Lines and total are immutable after creation (RN-05)
- Client can only view/cancel their own orders (RN-04)
- Client can only cancel from PENDIENTE state
- Admin can view all orders and transition from any non-terminal state
- DetallePedido copies nombre_producto and precio_unitario (RN-05)
- forma_pago must be EFECTIVO or TRANSFERENCIA (RN-06)
- direccion_entrega must be 5-200 chars (RN-06)
- PedidoUnitOfWork exposes both pedido and producto repositories

## Decision Gates

| Need | Action |
|------|--------|
| Create order | Validate stock, deduct stock, create lines with copies, calculate total |
| Transition state | Validate transition is allowed, update estado and updated_at |
| Cancel order | Restitute stock for each line, change state to CANCELADO |
| Check ownership | Compare pedido.usuario_id with current_user.id |
| Validate state | Check transition in state machine dict |

## State Machine

```python
# modules/pedidos/service.py
VALID_TRANSITIONS = {
    "PENDIENTE": ["EN_PREPARACION", "CANCELADO"],
    "EN_PREPARACION": ["ENTREGADO", "CANCELADO"],
    "ENTREGADO": [],  # Terminal
    "CANCELADO": []   # Terminal
}
```

## Order Schemas (modules/pedidos/schemas.py)

```python
from sqlmodel import SQLModel
from pydantic import Field
from datetime import datetime
from typing import Optional

class DetallePedidoCreate(SQLModel):
    producto_id: int
    cantidad: int = Field(ge=1)

class PedidoCreate(SQLModel):
    forma_pago: str = Field(pattern="^(EFECTIVO|TRANSFERENCIA)$")
    direccion_entrega: str = Field(min_length=5, max_length=200)
    notas: Optional[str] = None
    items: list[DetallePedidoCreate] = Field(min_length=1)

class DetallePedidoRead(SQLModel):
    id: int
    producto_id: int
    cantidad: int
    nombre_producto: str
    precio_unitario: float
    subtotal: float

class PedidoRead(SQLModel):
    id: int
    usuario_id: int
    estado: str
    forma_pago: str
    direccion_entrega: str
    notas: Optional[str]
    total: float
    created_at: datetime
    updated_at: datetime
    items: list[DetallePedidoRead]

class CambioEstado(SQLModel):
    estado: str = Field(pattern="^(EN_PREPARACION|ENTREGADO|CANCELADO)$")

class ResumenPedidos(SQLModel):
    total_pedidos: int
    pendientes: int
    en_preparacion: int
    entregados: int
    cancelados: int
    total_ventas: float  # Sum of entregados
```

## Repository (modules/pedidos/repository.py)

```python
from app.core.base_repository import BaseRepository
from .models import Pedido
from sqlmodel import select, col, func

class PedidoRepository(BaseRepository[Pedido]):
    def list_by_usuario(
        self,
        usuario_id: int,
        skip: int = 0,
        limit: int = 20
    ) -> tuple[list[Pedido], int]:
        statement = select(Pedido).where(Pedido.usuario_id == usuario_id)
        
        # Count total
        count_statement = select(func.count()).select_from(Pedido).where(
            Pedido.usuario_id == usuario_id
        )
        total = self.session.exec(count_statement).one()

        # Apply pagination
        statement = statement.order_by(col(Pedido.created_at).desc())
        statement = statement.offset(skip).limit(min(limit, 100))
        items = self.session.exec(statement).all()

        return items, total

    def list_all(
        self,
        estado: str | None = None,
        skip: int = 0,
        limit: int = 20
    ) -> tuple[list[Pedido], int]:
        statement = select(Pedido)

        if estado:
            statement = statement.where(Pedido.estado == estado)

        # Count total
        count_statement = select(func.count()).select_from(Pedido)
        if estado:
            count_statement = count_statement.where(Pedido.estado == estado)
        total = self.session.exec(count_statement).one()

        # Apply pagination
        statement = statement.order_by(col(Pedido.created_at).desc())
        statement = statement.offset(skip).limit(min(limit, 100))
        items = self.session.exec(statement).all()

        return items, total

    def count_by_estado(self) -> dict[str, int]:
        statement = select(Pedido.estado, func.count()).group_by(Pedido.estado)
        results = self.session.exec(statement).all()
        return dict(results)

    def sum_total_by_estado(self, estado: str) -> float:
        statement = select(func.sum(Pedido.total)).where(Pedido.estado == estado)
        result = self.session.exec(statement).one()
        return result or 0.0
```

## Unit of Work (modules/pedidos/unit_of_work.py)

```python
from app.core.unit_of_work import UnitOfWork
from .repository import PedidoRepository
from app.modules.productos.repository import ProductoRepository

class PedidoUnitOfWork(UnitOfWork):
    @property
    def pedidos(self) -> PedidoRepository:
        return PedidoRepository(self.session)

    @property
    def productos(self) -> ProductoRepository:
        return ProductoRepository(self.session)
```

## Exceptions (modules/pedidos/service.py)

```python
class PedidoNoEncontrado(Exception):
    pass

class StockInsuficiente(Exception):
    pass

class ProductoNoDisponible(Exception):
    pass

class ProductoRepetido(Exception):
    pass

class TransicionInvalida(Exception):
    pass

class PedidoAjeno(Exception):
    pass
```

## Service (modules/pedidos/service.py)

```python
from .unit_of_work import PedidoUnitOfWork
from .schemas import (
    PedidoCreate, PedidoRead, CambioEstado, ResumenPedidos,
    DetallePedidoRead
)
from .models import Pedido, DetallePedido
from app.modules.usuarios.models import Usuario

VALID_TRANSITIONS = {
    "PENDIENTE": ["EN_PREPARACION", "CANCELADO"],
    "EN_PREPARACION": ["ENTREGADO", "CANCELADO"],
    "ENTREGADO": [],
    "CANCELADO": []
}

class PedidoService:
    def __init__(self, uow: PedidoUnitOfWork):
        self.uow = uow

    def create(self, data: PedidoCreate, usuario: Usuario) -> PedidoRead:
        with self.uow as uow:
            # RN-01: Check for duplicate products
            producto_ids = [item.producto_id for item in data.items]
            if len(producto_ids) != len(set(producto_ids)):
                raise ProductoRepetido("No se permiten productos repetidos")

            # Create order
            pedido = Pedido(
                usuario_id=usuario.id,
                forma_pago=data.forma_pago,
                direccion_entrega=data.direccion_entrega,
                notas=data.notas,
                estado="PENDIENTE",
                total=0.0
            )
            uow.pedidos.add(pedido)

            total = 0.0
            for item_data in data.items:
                # Get product
                producto = uow.productos.get_by_id(item_data.producto_id)
                
                # Validate product
                if not producto or not producto.activo:
                    raise ProductoNoDisponible("Producto no encontrado o inactivo")
                
                if not producto.disponible:
                    raise ProductoNoDisponible("Producto no disponible")
                
                # Validate stock
                if producto.stock < item_data.cantidad:
                    raise StockInsuficiente(
                        f"Stock insuficiente para {producto.nombre}. "
                        f"Disponible: {producto.stock}, solicitado: {item_data.cantidad}"
                    )

                # Deduct stock
                producto.stock -= item_data.cantidad
                uow.productos.add(producto)

                # Create line with copies (RN-05)
                subtotal = producto.precio_base * item_data.cantidad
                detalle = DetallePedido(
                    pedido_id=pedido.id,
                    producto_id=producto.id,
                    cantidad=item_data.cantidad,
                    nombre_producto=producto.nombre,
                    precio_unitario=producto.precio_base,
                    subtotal=subtotal
                )
                uow.pedidos.session.add(detalle)
                total += subtotal

            # Update total
            pedido.total = total
            uow.pedidos.add(pedido)

            # Return schema inside block
            return PedidoRead(
                id=pedido.id,
                usuario_id=pedido.usuario_id,
                estado=pedido.estado,
                forma_pago=pedido.forma_pago,
                direccion_entrega=pedido.direccion_entrega,
                notas=pedido.notas,
                total=pedido.total,
                created_at=pedido.created_at,
                updated_at=pedido.updated_at,
                items=[
                    DetallePedidoRead.model_validate(item)
                    for item in pedido.items
                ]
            )

    def get(self, id: int, usuario: Usuario, es_admin: bool) -> PedidoRead:
        with self.uow as uow:
            pedido = uow.pedidos.get_by_id(id)
            if not pedido:
                raise PedidoNoEncontrado("Pedido no encontrado")

            # RN-04: Check ownership
            if not es_admin and pedido.usuario_id != usuario.id:
                raise PedidoAjeno("No puedes ver pedidos de otros usuarios")

            return PedidoRead(
                id=pedido.id,
                usuario_id=pedido.usuario_id,
                estado=pedido.estado,
                forma_pago=pedido.forma_pago,
                direccion_entrega=pedido.direccion_entrega,
                notas=pedido.notas,
                total=pedido.total,
                created_at=pedido.created_at,
                updated_at=pedido.updated_at,
                items=[
                    DetallePedidoRead.model_validate(item)
                    for item in pedido.items
                ]
            )

    def list_by_usuario(
        self,
        usuario: Usuario,
        skip: int = 0,
        limit: int = 20
    ) -> dict:
        with self.uow as uow:
            pedidos, total = uow.pedidos.list_by_usuario(usuario.id, skip, limit)
            return {
                "total": total,
                "items": [
                    PedidoRead(
                        id=p.id,
                        usuario_id=p.usuario_id,
                        estado=p.estado,
                        forma_pago=p.forma_pago,
                        direccion_entrega=p.direccion_entrega,
                        notas=p.notas,
                        total=p.total,
                        created_at=p.created_at,
                        updated_at=p.updated_at,
                        items=[DetallePedidoRead.model_validate(item) for item in p.items]
                    )
                    for p in pedidos
                ]
            }

    def list_all(
        self,
        estado: str | None = None,
        skip: int = 0,
        limit: int = 20
    ) -> dict:
        with self.uow as uow:
            pedidos, total = uow.pedidos.list_all(estado, skip, limit)
            return {
                "total": total,
                "items": [
                    PedidoRead(
                        id=p.id,
                        usuario_id=p.usuario_id,
                        estado=p.estado,
                        forma_pago=p.forma_pago,
                        direccion_entrega=p.direccion_entrega,
                        notas=p.notas,
                        total=p.total,
                        created_at=p.created_at,
                        updated_at=p.updated_at,
                        items=[DetallePedidoRead.model_validate(item) for item in p.items]
                    )
                    for p in pedidos
                ]
            }

    def change_state(
        self,
        id: int,
        data: CambioEstado,
        usuario: Usuario,
        es_admin: bool
    ) -> PedidoRead:
        with self.uow as uow:
            pedido = uow.pedidos.get_by_id(id)
            if not pedido:
                raise PedidoNoEncontrado("Pedido no encontrado")

            # RN-04: Check permissions
            if not es_admin:
                # Client can only cancel their own orders from PENDIENTE
                if pedido.usuario_id != usuario.id:
                    raise PedidoAjeno("No puedes modificar pedidos de otros usuarios")
                
                if data.estado != "CANCELADO":
                    raise TransicionInvalida("Solo puedes cancelar tus pedidos")
                
                if pedido.estado != "PENDIENTE":
                    raise TransicionInvalida("Solo puedes cancelar pedidos pendientes")
            else:
                # Admin can transition from any non-terminal state
                if pedido.estado in ["ENTREGADO", "CANCELADO"]:
                    raise TransicionInvalida("El pedido está en estado terminal")

            # RN-02: Validate transition
            allowed = VALID_TRANSITIONS.get(pedido.estado, [])
            if data.estado not in allowed:
                raise TransicionInvalida(
                    f"Transición inválida de {pedido.estado} a {data.estado}"
                )

            # RN-03: Restitute stock if cancelling
            if data.estado == "CANCELADO":
                for item in pedido.items:
                    producto = uow.productos.get_by_id(item.producto_id)
                    if producto:
                        producto.stock += item.cantidad
                        uow.productos.add(producto)

            # Update state
            pedido.estado = data.estado
            pedido.updated_at = datetime.utcnow()
            uow.pedidos.add(pedido)

            return PedidoRead(
                id=pedido.id,
                usuario_id=pedido.usuario_id,
                estado=pedido.estado,
                forma_pago=pedido.forma_pago,
                direccion_entrega=pedido.direccion_entrega,
                notas=pedido.notas,
                total=pedido.total,
                created_at=pedido.created_at,
                updated_at=pedido.updated_at,
                items=[DetallePedidoRead.model_validate(item) for item in pedido.items]
            )

    def get_resumen(self) -> ResumenPedidos:
        with self.uow as uow:
            counts = uow.pedidos.count_by_estado()
            total_ventas = uow.pedidos.sum_total_by_estado("ENTREGADO")
            
            return ResumenPedidos(
                total_pedidos=sum(counts.values()),
                pendientes=counts.get("PENDIENTE", 0),
                en_preparacion=counts.get("EN_PREPARACION", 0),
                entregados=counts.get("ENTREGADO", 0),
                cancelados=counts.get("CANCELADO", 0),
                total_ventas=total_ventas
            )
```

## Router (modules/pedidos/router.py)

```python
from fastapi import APIRouter, Depends, HTTPException
from .service import (
    PedidoService, PedidoNoEncontrado, StockInsuficiente,
    ProductoNoDisponible, ProductoRepetido, TransicionInvalida, PedidoAjeno
)
from .schemas import PedidoCreate, PedidoRead, CambioEstado, ResumenPedidos
from .unit_of_work import PedidoUnitOfWork
from app.core.deps import get_current_user, require_role
from app.modules.usuarios.models import Usuario

def get_pedido_service() -> PedidoService:
    uow = PedidoUnitOfWork()
    return PedidoService(uow)

router = APIRouter()

@router.post("/", response_model=PedidoRead, status_code=201)
def create_pedido(
    data: PedidoCreate,
    service: PedidoService = Depends(get_pedido_service),
    current_user: Usuario = Depends(get_current_user)
):
    try:
        return service.create(data, current_user)
    except ProductoRepetido as e:
        raise HTTPException(status_code=400, detail=str(e))
    except ProductoNoDisponible as e:
        raise HTTPException(status_code=400, detail=str(e))
    except StockInsuficiente as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/", response_model=dict)
def list_pedidos(
    service: PedidoService = Depends(get_pedido_service),
    current_user: Usuario = Depends(get_current_user),
    estado: str | None = None,
    skip: int = 0,
    limit: int = 20
):
    es_admin = current_user.role == "admin"
    
    if es_admin:
        return service.list_all(estado, skip, limit)
    else:
        return service.list_by_usuario(current_user, skip, limit)

@router.get("/resumen", response_model=ResumenPedidos)
def get_resumen(
    service: PedidoService = Depends(get_pedido_service),
    _=Depends(require_role(["admin"]))
):
    return service.get_resumen()

@router.get("/{id}", response_model=PedidoRead)
def get_pedido(
    id: int,
    service: PedidoService = Depends(get_pedido_service),
    current_user: Usuario = Depends(get_current_user)
):
    try:
        es_admin = current_user.role == "admin"
        return service.get(id, current_user, es_admin)
    except PedidoNoEncontrado as e:
        raise HTTPException(status_code=404, detail=str(e))
    except PedidoAjeno as e:
        raise HTTPException(status_code=403, detail=str(e))

@router.patch("/{id}/estado", response_model=PedidoRead)
def change_estado(
    id: int,
    data: CambioEstado,
    service: PedidoService = Depends(get_pedido_service),
    current_user: Usuario = Depends(get_current_user)
):
    try:
        es_admin = current_user.role == "admin"
        return service.change_state(id, data, current_user, es_admin)
    except PedidoNoEncontrado as e:
        raise HTTPException(status_code=404, detail=str(e))
    except PedidoAjeno as e:
        raise HTTPException(status_code=403, detail=str(e))
    except TransicionInvalida as e:
        raise HTTPException(status_code=400, detail=str(e))
```

## Execution Steps

1. Create Pedido and DetallePedido models
2. Create PedidoCreate, PedidoRead, CambioEstado, ResumenPedidos schemas
3. Create PedidoRepository with list_by_usuario, list_all, count_by_estado
4. Create PedidoUnitOfWork exposing pedidos and productos repos
5. Define state machine dict in service
6. Implement create() with stock deduction and line copies
7. Implement get() with ownership validation
8. Implement list methods with pagination
9. Implement change_state() with transition validation and stock restitution
10. Implement get_resumen() for admin dashboard
11. Create router with exception translation
12. Test transactional behavior (rollback on failure)

## Output Contract

Return:
- Atomic order creation with stock deduction
- State machine with valid transitions
- Stock restitution on cancellation
- Ownership validation (RN-04)
- Line immutability (RN-05)
- Order data validation (RN-06)
- Admin summary endpoint
- Proper error codes (400, 403, 404)

## References

- RN-01 to RN-06 (business rules)
- State machine table
- UML diagram (Pedido and DetallePedido)
- Backend specification (pedidos module)
