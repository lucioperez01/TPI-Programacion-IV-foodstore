---
name: sqlmodel-entities
description: "Trigger: SQLModel entities, models, schema, relations, domain modeling. Implement the 5 Food Store entities (Usuario, Categoria, Producto, Pedido, DetallePedido) with relations and soft delete."
license: Apache-2.0
metadata:
  author: food-store-tpi
  version: "1.0"
---

# SQLModel Entities

Implement the 5 domain entities from the UML diagram as SQLModel table models.

## Activation Contract

Use when:
- Creating domain models
- Adding fields or relations
- Reviewing model definitions against UML

## Hard Rules

- All primary keys are `id: int | None = Field(default=None, primary_key=True)` (autoincrement)
- Monetary amounts use `float`
- Dates use `datetime` (from `datetime` module)
- Soft delete via boolean flags: `disabled` for Usuario, `activo` for Categoria/Producto
- Pedidos NEVER delete physically; cancellation is a state transition
- DetallePedido stores a COPY of `nombre_producto` and `precio_unitario` (RN-05 immutability)
- Relation names must match UML exactly (see table below)
- Constraints (min/max values, allowed values) live in schemas with `Field`, not as DB CHECKs

## Decision Gates

| Need | Action |
|------|--------|
| New relation | Add Relationship[] on both sides with matching names from UML |
| Soft delete | Add boolean field (activo/disabled) with default value |
| Immutable copy | Duplicate field value at creation time, never update after |

## Entity Specification

### Usuario (`modules/usuarios/models.py`)
| Campo | Tipo | Default | Notas |
|-------|------|---------|-------|
| id | int | PK auto | |
| username | str | | unique=True, index=True |
| full_name | str | | |
| email | str | | unique=True, index=True |
| hashed_password | str | | |
| role | str | "user" | "user" or "admin" |
| disabled | bool | False | soft delete flag |
| created_at | datetime | now | |

Relations: `pedidos: list["Pedido"] = Relationship(back_populates="usuario")`

### Categoria (`modules/categorias/models.py`)
| Campo | Tipo | Default | Notas |
|-------|------|---------|-------|
| id | int | PK auto | |
| nombre | str | | unique=True, 2-100 chars |
| descripcion | str | "" | optional |
| activo | bool | True | soft delete flag |

Relations: `productos: list["Producto"] = Relationship(back_populates="categoria")`

### Producto (`modules/productos/models.py`)
| Campo | Tipo | Default | Notas |
|-------|------|---------|-------|
| id | int | PK auto | |
| categoria_id | int | FK | FK to Categoria.id |
| nombre | str | | |
| descripcion | str | "" | optional |
| precio_base | float | | >= 0 |
| imagen_url | str | "" | optional URL |
| stock | int | 0 | >= 0 |
| disponible | bool | True | |
| activo | bool | True | soft delete flag |

Relations: 
- `categoria: Optional["Categoria"] = Relationship(back_populates="productos")`
- `detalles: list["DetallePedido"] = Relationship(back_populates="producto")`

### Pedido (`modules/pedidos/models.py`)
| Campo | Tipo | Default | Notas |
|-------|------|---------|-------|
| id | int | PK auto | |
| usuario_id | int | FK | FK to Usuario.id |
| estado | str | "PENDIENTE" | state machine values |
| forma_pago | str | | "EFECTIVO" or "TRANSFERENCIA" |
| direccion_entrega | str | | 5-200 chars |
| notas | Optional[str] | None | optional |
| total | float | 0 | immutable after creation |
| created_at | datetime | now | |
| updated_at | datetime | now | |

Relations:
- `usuario: Optional["Usuario"] = Relationship(back_populates="pedidos")`
- `items: list["DetallePedido"] = Relationship(back_populates="pedido")`

### DetallePedido (`modules/pedidos/models.py`, same file as Pedido)
| Campo | Tipo | Default | Notas |
|-------|------|---------|-------|
| id | int | PK auto | |
| pedido_id | int | FK | FK to Pedido.id |
| producto_id | int | FK | FK to Producto.id |
| cantidad | int | | >= 1 |
| nombre_producto | str | | COPY from Producto.nombre |
| precio_unitario | float | | COPY from Producto.precio_base |
| subtotal | float | | precio_unitario * cantidad |

Relations:
- `pedido: Optional["Pedido"] = Relationship(back_populates="items")`
- `producto: Optional["Producto"] = Relationship(back_populates="detalles")`

## Relation Summary (must match UML exactly)

| Parent | Child | Parent attr | Child attr |
|--------|-------|-------------|------------|
| Categoria | Producto | productos | categoria |
| Usuario | Pedido | pedidos | usuario |
| Pedido | DetallePedido | items | pedido |
| Producto | DetallePedido | detalles | producto |

## Execution Steps

1. Import `SQLModel, Field, Relationship` from `sqlmodel`
2. Import `datetime` for timestamp fields
3. Use `Optional["RelatedModel"]` for forward references in type hints
4. Use string literals in `Relationship()` for forward references
5. Set `default_factory=datetime.utcnow` for created_at/updated_at
6. Define `Pedido` and `DetallePedido` in the same `models.py` file
7. All other models in their respective module's `models.py`

## Output Contract

Return:
- 5 model classes with all fields, types, defaults, and constraints
- Bidirectional relationships with exact names from UML
- Soft delete flags in place
- Immutable copies documented in DetallePedido

## References

- UML_FOOD_STORE.png / UML_FOOD_STORE.svg
- RN-05 (line immutability)
- RN-02 (state machine values)
