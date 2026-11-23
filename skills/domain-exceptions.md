---
name: domain-exceptions
description: "Trigger: domain exceptions, error handling, HTTP codes, exception translation. Implement domain exception pattern with Router translation to HTTP codes for Food Store."
license: Apache-2.0
metadata:
  author: food-store-tpi
  version: "1.0"
---

# Domain Exceptions Pattern

Implement domain-specific exceptions and translate them to HTTP codes in Router layer.

## Activation Contract

Use when:
- Adding business rule validation
- Returning specific error codes
- Translating domain errors to HTTP responses

## Hard Rules

- Service raises domain exceptions (not HTTPException)
- Router catches domain exceptions and translates to HTTPException
- Common codes (401, 400, 403, 422) handled by dependencies/FastAPI
- Domain codes: 404 (not found), 409 (duplicate), 403 (ownership), 400 (business rules)
- Exception classes defined in service.py or core/exceptions.py
- Error messages must be specific and actionable

## Decision Gates

| Need | Action |
|------|--------|
| Resource not found | Raise XNoEncontrado exception -> 404 |
| Duplicate value | Raise NombreDuplicado/UsuarioDuplicado -> 409 |
| Ownership violation | Raise PedidoAjeno -> 403 |
| Business rule violation | Raise StockInsuficiente, TransicionInvalida, etc -> 400 |
| Auth/role error | Use HTTPException directly (401, 403, 400) |

## Exception Hierarchy

**Option 1: Per-module exceptions (in service.py)**

```python
# modules/categorias/service.py
class CategoriaNoEncontrada(Exception):
    pass

class NombreDuplicado(Exception):
    pass

# modules/pedidos/service.py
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

**Option 2: Centralized exceptions (core/exceptions.py)**

```python
# core/exceptions.py
class NotFoundError(Exception):
    pass

class DuplicateError(Exception):
    pass

class OwnershipError(Exception):
    pass

class BusinessRuleError(Exception):
    pass

# modules/categorias/service.py
from app.core.exceptions import NotFoundError, DuplicateError

class CategoriaService:
    def get(self, id: int) -> CategoriaRead:
        categoria = self.uow.categorias.get_by_id(id)
        if not categoria:
            raise NotFoundError("Categoria no encontrada")
        # ...
```

**Recommendation:** Use Option 2 (centralized) for consistency, or Option 1 (per-module) if you prefer explicit naming. The examples below use Option 1.

## Exception to HTTP Code Mapping

| Exception | HTTP Code | When |
|-----------|-----------|------|
| CategoriaNoEncontrada | 404 | GET/PUT/PATCH/DELETE categoria inexistente |
| ProductoNoEncontrado | 404 | GET/PUT/PATCH/DELETE producto inexistente |
| PedidoNoEncontrado | 404 | GET pedido inexistente |
| UsuarioNoEncontrado | 404 | GET usuario inexistente |
| NombreDuplicado | 409 | POST/PUT categoria con nombre duplicado |
| UsuarioDuplicado | 409 | POST registro con username/email duplicado |
| PedidoAjeno | 403 | Cliente intenta acceder a pedido de otro usuario |
| StockInsuficiente | 400 | Crear pedido sin stock suficiente |
| ProductoNoDisponible | 400 | Crear pedido con producto inactivo/descontinuado |
| ProductoRepetido | 400 | Crear pedido con productos duplicados en items |
| TransicionInvalida | 400 | Cambiar estado a uno no permitido |
| CategoriaConProductos | 400 | (Opcional) Eliminar categoria con productos activos |

## Common HTTP Codes (handled automatically)

| Code | Handled By | When |
|------|------------|------|
| 401 | get_current_user | Cookie missing/invalid/expired |
| 400 | get_current_active_user | User disabled |
| 403 | require_role | Insufficient role |
| 422 | FastAPI | Schema validation failed |

## Router Translation Pattern

```python
from fastapi import APIRouter, Depends, HTTPException
from .service import CategoriaService, CategoriaNoEncontrada, NombreDuplicado
from .schemas import CategoriaCreate, CategoriaRead, CategoriaUpdate
from app.core.unit_of_work import UnitOfWork

def get_categoria_service() -> CategoriaService:
    uow = UnitOfWork()
    return CategoriaService(uow)

router = APIRouter()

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
    service: CategoriaService = Depends(get_categoria_service)
):
    try:
        return service.create(data)
    except NombreDuplicado as e:
        raise HTTPException(status_code=409, detail=str(e))

@router.delete("/{id}", status_code=204)
def delete_categoria(
    id: int,
    service: CategoriaService = Depends(get_categoria_service)
):
    try:
        service.delete(id)
    except CategoriaNoEncontrada as e:
        raise HTTPException(status_code=404, detail=str(e))
```

## Service Raising Exceptions

```python
class CategoriaService:
    def __init__(self, uow: UnitOfWork):
        self.uow = uow

    def get(self, id: int) -> CategoriaRead:
        with self.uow as uow:
            categoria = uow.categorias.get_by_id(id)
            if not categoria or not categoria.activo:
                raise CategoriaNoEncontrada("Categoria no encontrada")
            return CategoriaRead.model_validate(categoria)

    def create(self, data: CategoriaCreate) -> CategoriaRead:
        with self.uow as uow:
            # Check duplicate
            existing = uow.categorias.get_by_nombre(data.nombre)
            if existing and existing.activo:
                raise NombreDuplicado("El nombre ya existe")

            categoria = Categoria(**data.model_dump())
            uow.categorias.add(categoria)
            return CategoriaRead.model_validate(categoria)
```

## Execution Steps

1. Define exception classes in service.py (or core/exceptions.py)
2. Raise exceptions in Service methods when business rules fail
3. Catch exceptions in Router with try/except
4. Translate to HTTPException with appropriate code
5. Include specific error message in detail field

## Output Contract

Return:
- Domain exception classes defined
- Service raises exceptions (not HTTPException)
- Router translates exceptions to HTTPException
- Correct HTTP codes for each scenario
- Specific error messages

## References

- Backend specification (error codes table)
- RN-01 to RN-06 (business rules)
- API REST specification (common codes)
