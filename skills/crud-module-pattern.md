---
name: crud-module-pattern
description: "Trigger: CRUD module, categorias, productos, pagination, search, soft delete. Implement complete CRUD pattern with pagination, search, filters, and soft delete for Food Store modules."
license: Apache-2.0
metadata:
  author: food-store-tpi
  version: "1.0"
---

# CRUD Module Pattern

Implement complete CRUD endpoints with pagination, search, filters, and soft delete for categorias and productos modules.

## Activation Contract

Use when:
- Implementing categorias module
- Implementing productos module
- Adding new CRUD domain module

## Hard Rules

- Public list endpoints return only active records (activo=True)
- Soft delete: DELETE sets activo=False, returns 204
- Inactive records treated as nonexistent: GET/PUT/PATCH/DELETE return 404
- PUT is partial update (update sent fields, keep others)
- Pagination: skip/limit (default 0/20, max 100), response: {"total": N, "items": [...]}
- Search by name (contains), filter by category_id
- Write operations (POST/PUT/PATCH/DELETE) require admin role
- Read operations (GET) are public
- Stock changes via PATCH endpoint

## Decision Gates

| Need | Action |
|------|--------|
| List with pagination | Use skip/limit params, return {total, items} |
| Search by name | Use `contains` in SQL query |
| Filter by category | Add optional category_id param |
| Soft delete | Set activo=False, return 204 |
| Partial update | Use model_copy(update=data.model_dump(exclude_unset=True)) |
| Admin-only operation | Use require_role(["admin"]) dependency |

## Pagination Response Schema

```python
# core/schemas.py
from sqlmodel import SQLModel
from typing import TypeVar, Generic, Type
from pydantic import BaseModel

T = TypeVar("T")

class PaginatedResponse(BaseModel, Generic[T]):
    total: int
    items: list[T]
```

## Categorias Module

### Models (modules/categorias/models.py)
```python
from sqlmodel import SQLModel, Field, Relationship
from typing import Optional

class Categoria(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    nombre: str = Field(unique=True, index=True)
    descripcion: str = ""
    activo: bool = True

    productos: list["Producto"] = Relationship(back_populates="categoria")
```

### Schemas (modules/categorias/schemas.py)
```python
from sqlmodel import SQLModel
from pydantic import Field

class CategoriaCreate(SQLModel):
    nombre: str = Field(min_length=2, max_length=100)
    descripcion: str = ""

class CategoriaUpdate(SQLModel):
    nombre: str | None = Field(default=None, min_length=2, max_length=100)
    descripcion: str | None = None

class CategoriaRead(SQLModel):
    id: int
    nombre: str
    descripcion: str
    activo: bool
```

### Repository (modules/categorias/repository.py)
```python
from app.core.base_repository import BaseRepository
from .models import Categoria
from sqlmodel import select

class CategoriaRepository(BaseRepository[Categoria]):
    def get_by_nombre(self, nombre: str) -> Categoria | None:
        statement = select(Categoria).where(Categoria.nombre == nombre)
        return self.session.exec(statement).first()

    def get_all_active(self) -> list[Categoria]:
        statement = select(Categoria).where(Categoria.activo == True)
        return self.session.exec(statement).all()
```

### Unit of Work (modules/categorias/unit_of_work.py)
```python
from app.core.unit_of_work import UnitOfWork
from .repository import CategoriaRepository

class CategoriaUnitOfWork(UnitOfWork):
    @property
    def categorias(self) -> CategoriaRepository:
        return CategoriaRepository(self.session)
```

### Service (modules/categorias/service.py)
```python
from .unit_of_work import CategoriaUnitOfWork
from .schemas import CategoriaCreate, CategoriaUpdate, CategoriaRead
from .models import Categoria

class CategoriaNoEncontrada(Exception):
    pass

class NombreDuplicado(Exception):
    pass

class CategoriaService:
    def __init__(self, uow: CategoriaUnitOfWork):
        self.uow = uow

    def get(self, id: int) -> CategoriaRead:
        with self.uow as uow:
            categoria = uow.categorias.get_by_id(id)
            if not categoria or not categoria.activo:
                raise CategoriaNoEncontrada("Categoria no encontrada")
            return CategoriaRead.model_validate(categoria)

    def get_all(self) -> list[CategoriaRead]:
        with self.uow as uow:
            categorias = uow.categorias.get_all_active()
            return [CategoriaRead.model_validate(c) for c in categorias]

    def create(self, data: CategoriaCreate) -> CategoriaRead:
        with self.uow as uow:
            existing = uow.categorias.get_by_nombre(data.nombre)
            if existing and existing.activo:
                raise NombreDuplicado("El nombre ya existe")

            categoria = Categoria(**data.model_dump())
            uow.categorias.add(categoria)
            return CategoriaRead.model_validate(categoria)

    def update(self, id: int, data: CategoriaUpdate) -> CategoriaRead:
        with self.uow as uow:
            categoria = uow.categorias.get_by_id(id)
            if not categoria or not categoria.activo:
                raise CategoriaNoEncontrada("Categoria no encontrada")

            # Check duplicate if nombre changed
            if data.nombre and data.nombre != categoria.nombre:
                existing = uow.categorias.get_by_nombre(data.nombre)
                if existing and existing.activo:
                    raise NombreDuplicado("El nombre ya existe")

            # Partial update
            update_data = data.model_dump(exclude_unset=True)
            for key, value in update_data.items():
                setattr(categoria, key, value)
            
            uow.categorias.add(categoria)
            return CategoriaRead.model_validate(categoria)

    def delete(self, id: int) -> None:
        with self.uow as uow:
            categoria = uow.categorias.get_by_id(id)
            if not categoria or not categoria.activo:
                raise CategoriaNoEncontrada("Categoria no encontrada")
            
            categoria.activo = False
            uow.categorias.add(categoria)
```

### Router (modules/categorias/router.py)
```python
from fastapi import APIRouter, Depends, HTTPException
from .service import CategoriaService, CategoriaNoEncontrada, NombreDuplicado
from .schemas import CategoriaCreate, CategoriaUpdate, CategoriaRead
from .unit_of_work import CategoriaUnitOfWork
from app.core.deps import require_role

def get_categoria_service() -> CategoriaService:
    uow = CategoriaUnitOfWork()
    return CategoriaService(uow)

router = APIRouter()

@router.get("/", response_model=list[CategoriaRead])
def get_all_categorias(
    service: CategoriaService = Depends(get_categoria_service)
):
    return service.get_all()

@router.get("/{id}", response_model=CategoriaRead)
def get_categoria(
    id: int,
    service: CategoriaService = Depends(get_categoria_service)
):
    try:
        return service.get(id)
    except CategoriaNoEncontrada as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.post("/", response_model=CategoriaRead, status_code=201)
def create_categoria(
    data: CategoriaCreate,
    service: CategoriaService = Depends(get_categoria_service),
    _=Depends(require_role(["admin"]))
):
    try:
        return service.create(data)
    except NombreDuplicado as e:
        raise HTTPException(status_code=409, detail=str(e))

@router.put("/{id}", response_model=CategoriaRead)
def update_categoria(
    id: int,
    data: CategoriaUpdate,
    service: CategoriaService = Depends(get_categoria_service),
    _=Depends(require_role(["admin"]))
):
    try:
        return service.update(id, data)
    except CategoriaNoEncontrada as e:
        raise HTTPException(status_code=404, detail=str(e))
    except NombreDuplicado as e:
        raise HTTPException(status_code=409, detail=str(e))

@router.delete("/{id}", status_code=204)
def delete_categoria(
    id: int,
    service: CategoriaService = Depends(get_categoria_service),
    _=Depends(require_role(["admin"]))
):
    try:
        service.delete(id)
    except CategoriaNoEncontrada as e:
        raise HTTPException(status_code=404, detail=str(e))
```

## Productos Module

### Models (modules/productos/models.py)
```python
from sqlmodel import SQLModel, Field, Relationship
from typing import Optional
from .categorias.models import Categoria

class Producto(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    categoria_id: int = Field(foreign_key="categoria.id")
    nombre: str
    descripcion: str = ""
    precio_base: float = Field(ge=0)
    imagen_url: str = ""
    stock: int = Field(default=0, ge=0)
    disponible: bool = True
    activo: bool = True

    categoria: Optional[Categoria] = Relationship(back_populates="productos")
    detalles: list["DetallePedido"] = Relationship(back_populates="producto")
```

### Schemas (modules/productos/schemas.py)
```python
from sqlmodel import SQLModel
from pydantic import Field

class ProductoCreate(SQLModel):
    categoria_id: int
    nombre: str
    descripcion: str = ""
    precio_base: float = Field(ge=0)
    imagen_url: str = ""
    stock: int = Field(default=0, ge=0)
    disponible: bool = True

class ProductoUpdate(SQLModel):
    categoria_id: int | None = None
    nombre: str | None = None
    descripcion: str | None = None
    precio_base: float | None = Field(default=None, ge=0)
    imagen_url: str | None = None
    stock: int | None = Field(default=None, ge=0)
    disponible: bool | None = None

class ProductoRead(SQLModel):
    id: int
    categoria_id: int
    nombre: str
    descripcion: str
    precio_base: float
    imagen_url: str
    stock: int
    disponible: bool
    activo: bool

class ProductoStockUpdate(SQLModel):
    stock: int = Field(ge=0)
    disponible: bool | None = None
```

### Repository (modules/productos/repository.py)
```python
from app.core.base_repository import BaseRepository
from .models import Producto
from sqlmodel import select, col

class ProductoRepository(BaseRepository[Producto]):
    def search(
        self,
        nombre: str | None = None,
        categoria_id: int | None = None,
        skip: int = 0,
        limit: int = 20
    ) -> tuple[list[Producto], int]:
        statement = select(Producto).where(
            Producto.activo == True,
            Producto.disponible == True,
            Producto.stock > 0
        )

        if nombre:
            statement = statement.where(col(Producto.nombre).contains(nombre))
        
        if categoria_id:
            statement = statement.where(Producto.categoria_id == categoria_id)

        # Count total before pagination
        count_statement = statement.count()
        total = self.session.exec(count_statement).one()

        # Apply pagination
        statement = statement.offset(skip).limit(min(limit, 100))
        items = self.session.exec(statement).all()

        return items, total
```

### Service (modules/productos/service.py)
```python
from .unit_of_work import ProductoUnitOfWork
from .schemas import ProductoCreate, ProductoUpdate, ProductoRead, ProductoStockUpdate
from .models import Producto
from app.core.schemas import PaginatedResponse

class ProductoNoEncontrado(Exception):
    pass

class ProductoService:
    def __init__(self, uow: ProductoUnitOfWork):
        self.uow = uow

    def search(
        self,
        nombre: str | None = None,
        categoria_id: int | None = None,
        skip: int = 0,
        limit: int = 20
    ) -> PaginatedResponse[ProductoRead]:
        with self.uow as uow:
            items, total = uow.productos.search(nombre, categoria_id, skip, limit)
            return PaginatedResponse(
                total=total,
                items=[ProductoRead.model_validate(p) for p in items]
            )

    def get(self, id: int) -> ProductoRead:
        with self.uow as uow:
            producto = uow.productos.get_by_id(id)
            if not producto or not producto.activo:
                raise ProductoNoEncontrado("Producto no encontrado")
            return ProductoRead.model_validate(producto)

    def create(self, data: ProductoCreate) -> ProductoRead:
        with self.uow as uow:
            producto = Producto(**data.model_dump())
            uow.productos.add(producto)
            return ProductoRead.model_validate(producto)

    def update(self, id: int, data: ProductoUpdate) -> ProductoRead:
        with self.uow as uow:
            producto = uow.productos.get_by_id(id)
            if not producto or not producto.activo:
                raise ProductoNoEncontrado("Producto no encontrado")

            update_data = data.model_dump(exclude_unset=True)
            for key, value in update_data.items():
                setattr(producto, key, value)
            
            uow.productos.add(producto)
            return ProductoRead.model_validate(producto)

    def update_stock(self, id: int, data: ProductoStockUpdate) -> ProductoRead:
        with self.uow as uow:
            producto = uow.productos.get_by_id(id)
            if not producto or not producto.activo:
                raise ProductoNoEncontrado("Producto no encontrado")

            producto.stock = data.stock
            if data.disponible is not None:
                producto.disponible = data.disponible
            
            uow.productos.add(producto)
            return ProductoRead.model_validate(producto)

    def delete(self, id: int) -> None:
        with self.uow as uow:
            producto = uow.productos.get_by_id(id)
            if not producto or not producto.activo:
                raise ProductoNoEncontrado("Producto no encontrado")
            
            producto.activo = False
            uow.productos.add(producto)
```

## Execution Steps

1. Create Categoria model, schemas, repository, UoW, service, router
2. Implement full CRUD for categorias with soft delete
3. Create Producto model, schemas, repository, UoW, service, router
4. Implement search with pagination in ProductoRepository
5. Implement stock update endpoint in productos
6. Add admin role protection to all write operations
7. Test soft delete behavior (inactive records return 404)

## Output Contract

Return:
- Complete CRUD for categorias (GET all, GET by id, POST, PUT, DELETE)
- Complete CRUD for productos with pagination and search
- Soft delete implementation (activo=False)
- Admin role protection on write operations
- Pagination response: {total, items}
- Search by nombre (contains), filter by categoria_id
- Stock update endpoint for productos

## References

- Backend specification (API REST section)
- Pagination specification (skip/limit)
- Soft delete rules (activo field)
- Role permissions table
