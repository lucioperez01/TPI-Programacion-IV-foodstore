---
name: seed-and-docs
description: "Trigger: seed data, README, .env.example, documentation, setup instructions. Create automatic seed script, README.md with setup instructions, and .env.example files for Food Store TPI."
license: Apache-2.0
metadata:
  author: food-store-tpi
  version: "1.0"
---

# Seed and Documentation

Create automatic seed script, comprehensive README, and environment configuration files.

## Activation Contract

Use when:
- Setting up initial data (admin, categories, products)
- Creating project documentation
- Preparing .env files

## Hard Rules

- Seed script loads admin user, categories, and products
- Seed is idempotent (can run multiple times safely)
- Admin credentials: username="admin", password="admin123", email="admin@foodstore.com"
- Password hashed with bcrypt before saving
- README in project root (not in backend/ or frontend/)
- README includes: requirements, installation, execution, environment variables, seed credentials, repository URL
- .env.example files in both backend/ and frontend/
- No sensitive data in .env.example (use placeholders)
- Instructions must work on a clean machine

## Decision Gates

| Need | Action |
|------|--------|
| Initial data | Run seed script |
| Check if seed needed | Query database before inserting |
| Document setup | Add to README.md |
| Environment config | Add to .env.example |

## Seed Script (backend/app/db/seed.py)

```python
from sqlmodel import Session
from app.core.database import engine, create_all_tables
from app.core.security import hash_password
from app.modules.usuarios.models import Usuario
from app.modules.categorias.models import Categoria
from app.modules.productos.models import Producto

def seed_admin(session: Session) -> None:
    """Create admin user if not exists."""
    existing = session.query(Usuario).filter(Usuario.username == "admin").first()
    if existing:
        print("Admin user already exists")
        return
    
    admin = Usuario(
        username="admin",
        email="admin@foodstore.com",
        full_name="Administrador",
        hashed_password=hash_password("admin123"),
        role="admin"
    )
    session.add(admin)
    print("Admin user created: admin / admin123")

def seed_categories(session: Session) -> dict[str, Categoria]:
    """Create categories if not exist."""
    categories_data = [
        {"nombre": "Pizzas", "descripcion": "Pizzas artesanales"},
        {"nombre": "Hamburguesas", "descripcion": "Hamburguesas gourmet"},
        {"nombre": "Bebidas", "descripcion": "Bebidas frías y calientes"},
        {"nombre": "Postres", "descripcion": "Postres caseros"},
    ]
    
    categories = {}
    for data in categories_data:
        existing = session.query(Categoria).filter(
            Categoria.nombre == data["nombre"]
        ).first()
        
        if existing:
            categories[data["nombre"]] = existing
            print(f"Category '{data['nombre']}' already exists")
        else:
            category = Categoria(**data)
            session.add(category)
            session.flush()  # Get ID
            categories[data["nombre"]] = category
            print(f"Category created: {data['nombre']}")
    
    return categories

def seed_products(session: Session, categories: dict[str, Categoria]) -> None:
    """Create products if not exist."""
    products_data = [
        {
            "categoria": "Pizzas",
            "nombre": "Pizza Margherita",
            "descripcion": "Tomate, mozzarella, albahaca",
            "precio_base": 1500.0,
            "stock": 50,
        },
        {
            "categoria": "Pizzas",
            "nombre": "Pizza Pepperoni",
            "descripcion": "Tomate, mozzarella, pepperoni",
            "precio_base": 1700.0,
            "stock": 40,
        },
        {
            "categoria": "Hamburguesas",
            "nombre": "Hamburguesa Clásica",
            "descripcion": "Carne, lechuga, tomate, queso cheddar",
            "precio_base": 1200.0,
            "stock": 60,
        },
        {
            "categoria": "Hamburguesas",
            "nombre": "Hamburguesa BBQ",
            "descripcion": "Carne, bacon, cebolla caramelizada, salsa BBQ",
            "precio_base": 1400.0,
            "stock": 45,
        },
        {
            "categoria": "Bebidas",
            "nombre": "Coca-Cola 500ml",
            "descripcion": "Gaseosa",
            "precio_base": 300.0,
            "stock": 100,
        },
        {
            "categoria": "Bebidas",
            "nombre": "Agua Mineral 500ml",
            "descripcion": "Agua sin gas",
            "precio_base": 200.0,
            "stock": 80,
        },
        {
            "categoria": "Postres",
            "nombre": "Tiramisú",
            "descripcion": "Postre italiano con café y mascarpone",
            "precio_base": 800.0,
            "stock": 30,
        },
        {
            "categoria": "Postres",
            "nombre": "Brownie con Helado",
            "descripcion": "Brownie de chocolate con helado de vainilla",
            "precio_base": 900.0,
            "stock": 35,
        },
    ]
    
    for data in products_data:
        existing = session.query(Producto).filter(
            Producto.nombre == data["nombre"]
        ).first()
        
        if existing:
            print(f"Product '{data['nombre']}' already exists")
        else:
            category = categories[data["categoria"]]
            product = Producto(
                categoria_id=category.id,
                nombre=data["nombre"],
                descripcion=data["descripcion"],
                precio_base=data["precio_base"],
                stock=data["stock"],
            )
            session.add(product)
            print(f"Product created: {data['nombre']}")

def seed() -> None:
    """Run seed script."""
    # Create tables
    create_all_tables()
    
    # Seed data in transaction
    with Session(engine) as session:
        try:
            seed_admin(session)
            categories = seed_categories(session)
            seed_products(session, categories)
            
            session.commit()
            print("\nSeed completed successfully!")
        except Exception as e:
            session.rollback()
            print(f"\nSeed failed: {e}")
            raise

if __name__ == "__main__":
    seed()
```

## README.md

```markdown
# Food Store - TPI Programación IV

Aplicación web para un negocio de comidas con backend FastAPI + SQLModel y frontend React + TypeScript.

## Requisitos

- Python 3.11+ (3.14 no compatible con SQLModel 0.0.22)
- Node.js 18+ con pnpm
- PostgreSQL 15+ (o SQLite para desarrollo local)

## Instalación

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### Frontend

```bash
cd frontend
pnpm install
```

## Configuración

### Backend

Copiar `backend/.env.example` a `backend/.env` y ajustar las variables:

```bash
cp backend/.env.example backend/.env
```

Variables de entorno:

- `DATABASE_URL`: URL de conexión a PostgreSQL (ej: `postgresql://user:password@localhost:5432/foodstore`)
- `SECRET_KEY`: Clave secreta para JWT (generar una aleatoria)
- `ALGORITHM`: Algoritmo de encriptación (default: `HS256`)
- `ACCESS_TOKEN_EXPIRE_MINUTES`: Tiempo de expiración del token (default: `30`)
- `FRONTEND_ORIGIN`: URL del frontend (ej: `http://localhost:5173`)

### Frontend

Copiar `frontend/.env.example` a `frontend/.env`:

```bash
cp frontend/.env.example frontend/.env
```

Variables de entorno:

- `VITE_API_URL`: URL de la API backend (ej: `http://localhost:8000/api/v1`)

## Ejecución

### Base de datos

Crear la base de datos en PostgreSQL:

```sql
CREATE DATABASE foodstore;
```

### Seed de datos

Ejecutar el seed para crear el usuario admin, categorías y productos iniciales:

```bash
cd backend
python -m app.db.seed
```

Credenciales del admin:
- Usuario: `admin`
- Contraseña: `admin123`
- Email: `admin@foodstore.com`

### Backend

```bash
cd backend
uvicorn app.main:app --reload
```

La API estará disponible en `http://localhost:8000`
Documentación en `http://localhost:8000/docs` y `http://localhost:8000/redoc`

### Frontend

```bash
cd frontend
pnpm dev
```

La aplicación estará disponible en `http://localhost:5173`

## Estructura del proyecto

```
.
├── backend/
│   ├── app/
│   │   ├── core/          # Infraestructura compartida
│   │   ├── modules/       # Módulos de dominio
│   │   └── db/            # Seed y migraciones
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/           # Cliente Axios
│   │   ├── components/    # Componentes compartidos
│   │   ├── features/      # Módulos por feature
│   │   ├── stores/        # Zustand stores
│   │   └── types/         # Tipos TypeScript
│   ├── package.json
│   └── .env.example
└── README.md
```

## Tecnologías

### Backend
- FastAPI
- SQLModel
- PostgreSQL + psycopg2
- JWT en cookie HttpOnly
- bcrypt para contraseñas

### Frontend
- React 18 + TypeScript
- Vite
- Tailwind CSS
- React Router v6
- TanStack Query, Form, Table
- Zustand

## Características

- Autenticación con JWT en cookie HttpOnly
- Autorización por roles (user, admin)
- Catálogo de productos con búsqueda y filtros
- Carrito de compras persistente
- Gestión de pedidos con máquina de estados
- Panel de administración completo
- Descuento y restitución de stock transaccional

## Repositorio

URL del repositorio: [Agregar URL de GitHub aquí]
```

## .env.example Files

### backend/.env.example

```env
DATABASE_URL=postgresql://user:password@localhost:5432/foodstore
SECRET_KEY=your-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
FRONTEND_ORIGIN=http://localhost:5173
```

### frontend/.env.example

```env
VITE_API_URL=http://localhost:8000/api/v1
```

## Execution Steps

1. Create `backend/app/db/seed.py` with seed script
2. Implement idempotent seed for admin user
3. Implement idempotent seed for categories
4. Implement idempotent seed for products
5. Test seed script runs successfully
6. Create `backend/.env.example` with all variables
7. Create `frontend/.env.example` with VITE_API_URL
8. Create comprehensive README.md in project root
9. Include all sections: requirements, installation, configuration, execution, structure, technologies
10. Add placeholder for repository URL

## Output Contract

Return:
- Idempotent seed script that creates admin, categories, and products
- Admin user with hashed password
- .env.example files for backend and frontend
- Comprehensive README.md with setup instructions
- Instructions that work on a clean machine
- Seed credentials documented

## References

- Backend specification (seed requirements)
- Frontend specification (environment variables)
- CE02 and CE03 evaluation criteria
