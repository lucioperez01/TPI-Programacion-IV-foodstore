---
name: unit-of-work
description: "Trigger: unit of work, UoW, repository pattern, BaseRepository, transactional service. Implement UoW with context manager, BaseRepository generic, and transactional service pattern for Food Store."
license: Apache-2.0
metadata:
  author: food-store-tpi
  version: "1.0"
---

# Unit of Work and Repository Pattern

Implement transactional pattern with context manager for categorias, productos, and pedidos modules.

## Activation Contract

Use when:
- Implementing repositories
- Writing services that modify data
- Adding new domain modules requiring transactions

## Hard Rules

- BaseRepository[T] is generic, works with any SQLModel table
- UnitOfWork opens session in __enter__, commits/rollbacks/closes in __exit__
- **NEVER** call session.commit() in Service or Router
- Service opens UoW with `with self.uow as uow:` and returns schema INSIDE the block
- Router obtains Service via Depends(get_{modulo}_service), never opens UoW
- UoW exposes repositories as properties sharing the same session
- All repositories in categorias, productos, pedidos must follow this pattern
- Auth and usuarios may use direct session injection (security project style)

## Decision Gates

| Need | Action |
|------|--------|
| Standard query (by id, all, add, delete) | Use BaseRepository[T] method |
| Custom query (search, filter, count) | Create method in specific Repository |
| Multiple tables in transaction | Create specific UnitOfWork exposing multiple repos |

## BaseRepository Specification

**Location:** `app/core/base_repository.py`

```python
from typing import TypeVar, Generic, Type
from sqlmodel import SQLModel, Session, select

T = TypeVar("T", bound=SQLModel)

class BaseRepository(Generic[T]):
    def __init__(self, session: Session, model: Type[T]):
        self.session = session
        self.model = model

    def get_by_id(self, id: int) -> T | None:
        return self.session.get(self.model, id)

    def get_all(self) -> list[T]:
        statement = select(self.model)
        return self.session.exec(statement).all()

    def add(self, obj: T) -> T:
        self.session.add(obj)
        self.session.flush()
        return obj

    def delete(self, obj: T) -> None:
        self.session.delete(obj)
```

**Key points:**
- `get_all` returns list, not paginated (pagination is service-level concern)
- `add` uses flush() to get ID without committing
- Generic type T allows type-safe operations

## UnitOfWork Base Specification

**Location:** `app/core/unit_of_work.py`

```python
from sqlmodel import Session
from app.core.database import session_factory

class UnitOfWork:
    def __enter__(self):
        self.session = session_factory()
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        if exc_type is not None:
            self.session.rollback()
        else:
            self.session.commit()
        self.session.close()
```

**Key points:**
- Session created in __enter__
- Rollback on exception, commit on success
- Session always closed
- No commit() calls outside __exit__

## Specific UnitOfWork (Example: Pedidos)

**Location:** `app/modules/pedidos/unit_of_work.py`

```python
from app.core.unit_of_work import UnitOfWork
from app.modules.pedidos.repository import PedidoRepository
from app.modules.productos.repository import ProductoRepository

class PedidoUnitOfWork(UnitOfWork):
    @property
    def pedidos(self) -> PedidoRepository:
        return PedidoRepository(self.session)

    @property
    def productos(self) -> ProductoRepository:
        return ProductoRepository(self.session)
```

**Key points:**
- Inherits from base UnitOfWork
- Exposes repositories as properties
- All repos share the same session
- PedidoUnitOfWork needs both pedido and producto repos for stock operations

## Service Pattern (Transactional)

**Location:** `app/modules/{modulo}/service.py`

```python
class CategoriaService:
    def __init__(self, uow: UnitOfWork):
        self.uow = uow

    def create(self, data: CategoriaCreate) -> CategoriaRead:
        with self.uow as uow:
            # Validate business rules
            existing = uow.categorias.get_by_nombre(data.nombre)
            if existing:
                raise NombreDuplicado()

            # Create and add
            categoria = Categoria(**data.model_dump())
            uow.categorias.add(categoria)

            # Return schema INSIDE the block
            return CategoriaRead.model_validate(categoria)
```

**Key points:**
- Service receives UoW (not session) in constructor
- Opens UoW with `with self.uow as uow:`
- All operations (validation, creation, query) inside the block
- Return schema INSIDE the block (before commit happens)
- Exception triggers rollback automatically

## Router Pattern

**Location:** `app/modules/{modulo}/router.py`

```python
from fastapi import APIRouter, Depends

def get_categoria_service() -> CategoriaService:
    uow = UnitOfWork()
    return CategoriaService(uow)

router = APIRouter()

@router.post("/", status_code=201)
def create_categoria(
    data: CategoriaCreate,
    service: CategoriaService = Depends(get_categoria_service)
):
    return service.create(data)
```

**Key points:**
- Router obtains Service via Depends
- Router NEVER opens UoW directly
- Router translates domain exceptions to HTTPException

## Specific Repository Example

**Location:** `app/modules/categorias/repository.py`

```python
from app.core.base_repository import BaseRepository
from app.modules.categorias.models import Categoria

class CategoriaRepository(BaseRepository[Categoria]):
    def get_by_nombre(self, nombre: str) -> Categoria | None:
        statement = select(Categoria).where(Categoria.nombre == nombre)
        return self.session.exec(statement).first()
```

**Key points:**
- Inherits standard methods from BaseRepository
- Adds custom queries (get_by_nombre)
- No business rules in repository (only data access)

## Execution Steps

1. Create `core/base_repository.py` with BaseRepository[T]
2. Create `core/unit_of_work.py` with base UnitOfWork class
3. For each domain module (categorias, productos, pedidos):
   - Create `repository.py` inheriting BaseRepository
   - Add custom query methods
   - Create `unit_of_work.py` (specific, exposing repos)
   - Create `service.py` using UoW pattern
   - Create `router.py` with Depends(get_{modulo}_service)

## Output Contract

Return:
- BaseRepository[T] with get_by_id, get_all, add, delete
- UnitOfWork base with context manager
- Specific repositories with custom queries
- Specific UnitOfWork exposing multiple repositories
- Services using `with self.uow as uow:` pattern
- Routers using Depends, never opening UoW

## References

- Backend architecture specification (layer chain)
- RN-01 (transactional order creation)
- RN-03 (transactional stock restitution)
