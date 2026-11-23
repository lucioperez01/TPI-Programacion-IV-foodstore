# Food Store - Backend

Backend API REST para el sistema de gestión de pedidos de Food Store, construido con FastAPI y SQLModel.

## Requisitos

- Python 3.11+ (no compatible con 3.14)
- PostgreSQL 15+ (o SQLite para desarrollo local)

## Instalación

1. Crear un entorno virtual:

```bash
python -m venv venv
```

2. Activar el entorno virtual:

**Windows:**
```bash
venv\Scripts\activate
```

**Linux/Mac:**
```bash
source venv/bin/activate
```

3. Instalar dependencias:

```bash
pip install -r requirements.txt
```

## Configuración

1. Copiar el archivo `.env.example` a `.env`:

```bash
cp .env.example .env
```

2. Editar `.env` con tus configuraciones:

```env
DATABASE_URL=postgresql+psycopg2://usuario:contrasena@localhost:5432/foodstore
SECRET_KEY=tu-clave-secreta-aqui
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
FRONTEND_ORIGIN=http://localhost:5173
```

**Nota:** Para usar SQLite en desarrollo:
```env
DATABASE_URL=sqlite:///./foodstore.db
```

## Base de Datos

1. Crear la base de datos en PostgreSQL:

```sql
CREATE DATABASE foodstore;
```

2. Ejecutar el seed para crear datos iniciales:

```bash
python -m app.db.seed
```

Esto creará:
- Usuario admin: `admin` / `admin123`
- Usuario cliente: `cliente` / `cliente123`
- 4 categorías de productos
- 12 productos de ejemplo

## Ejecución

Iniciar el servidor de desarrollo:

```bash
uvicorn app.main:app --reload
```

El servidor estará disponible en: `http://localhost:8000`

### Documentación API

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Estructura del Proyecto

```
backend/
├── app/
│   ├── core/                 # Configuración y utilidades centrales
│   │   ├── config.py        # Configuración con pydantic-settings
│   │   ├── database.py      # Conexión a base de datos
│   │   ├── seguridad.py     # Hash de contraseñas y JWT
│   │   ├── deps.py          # Dependencias de autenticación
│   │   ├── repositorio_base.py  # Repositorio genérico
│   │   └── unit_of_work.py  # Patrón Unit of Work
│   ├── modules/             # Módulos de dominio
│   │   ├── auth/           # Autenticación
│   │   ├── usuarios/       # Gestión de usuarios
│   │   ├── categorias/     # CRUD de categorías
│   │   ├── productos/      # CRUD de productos
│   │   └── pedidos/        # Gestión de pedidos
│   ├── db/
│   │   └── seed.py         # Script de seed
│   └── main.py             # Punto de entrada
├── requirements.txt
├── .env.example
└── README.md
```

## Endpoints Principales

### Autenticación
- `POST /api/v1/auth/registro` - Registrar nuevo usuario
- `POST /api/v1/auth/token` - Login (obtener token)
- `POST /api/v1/auth/logout` - Logout
- `GET /api/v1/auth/me` - Obtener usuario actual

### Categorías
- `GET /api/v1/categorias/` - Listar categorías (público)
- `POST /api/v1/categorias/` - Crear categoría (admin)
- `PUT /api/v1/categorias/{id}` - Actualizar categoría (admin)
- `DELETE /api/v1/categorias/{id}` - Eliminar categoría (admin)

### Productos
- `GET /api/v1/productos/` - Listar productos con filtros y paginación (público)
- `POST /api/v1/productos/` - Crear producto (admin)
- `PUT /api/v1/productos/{id}` - Actualizar producto (admin)
- `PATCH /api/v1/productos/{id}/stock` - Actualizar stock (admin)
- `DELETE /api/v1/productos/{id}` - Eliminar producto (admin)

### Pedidos
- `POST /api/v1/pedidos/` - Crear pedido (autenticado)
- `GET /api/v1/pedidos/` - Listar pedidos (cliente: propios, admin: todos)
- `GET /api/v1/pedidos/{id}` - Obtener pedido (dueño o admin)
- `PATCH /api/v1/pedidos/{id}/estado` - Cambiar estado (dueño o admin)
- `GET /api/v1/pedidos/resumen` - Resumen de pedidos (admin)

## Reglas de Negocio

### Pedidos
- **RN-01**: Creación transaccional con descuento de stock
- **RN-02**: Máquina de estados (PENDIENTE → EN_PREPARACION → ENTREGADO/CANCELADO)
- **RN-03**: Restitución de stock al cancelar
- **RN-04**: Permisos por rol y propietario
- **RN-05**: Inmutabilidad de líneas y total
- **RN-06**: Validación de forma de pago y dirección

### Estados de Pedido
- `PENDIENTE` → Puede cambiar a `EN_PREPARACION` o `CANCELADO`
- `EN_PREPARACION` → Puede cambiar a `ENTREGADO` o `CANCELADO`
- `ENTREGADO` → Estado terminal
- `CANCELADO` → Estado terminal

## Tecnologías

- **FastAPI**: Framework web moderno y rápido
- **SQLModel**: ORM basado en SQLAlchemy y Pydantic
- **PostgreSQL**: Base de datos principal
- **JWT**: Autenticación con tokens en cookies HttpOnly
- **bcrypt**: Hash seguro de contraseñas
