# Food Store - Sistema Completo

Aplicación web completa para gestión de pedidos de comida, construida con FastAPI (backend) y React + TypeScript (frontend).

## 📋 Características

### Backend
- ✅ API REST con FastAPI
- ✅ Autenticación JWT con cookies HttpOnly
- ✅ Autorización por roles (admin/user)
- ✅ Base de datos PostgreSQL
- ✅ Arquitectura en capas (Unit of Work pattern)
- ✅ CRUD completo de categorías y productos
- ✅ Sistema de pedidos con máquina de estados
- ✅ Gestión transaccional de stock

### Frontend
- ✅ React 18 + TypeScript
- ✅ Tailwind CSS
- ✅ TanStack Query para manejo de estado
- ✅ TanStack Form para formularios
- ✅ Zustand para estado global
- ✅ Rutas protegidas por autenticación
- ✅ Interfaz responsiva

## 🚀 Instalación y Ejecución

### Prerequisitos
- Node.js 18+ y npm/pnpm
- Python 3.11+
- PostgreSQL 15+

### 1. Base de Datos

Crear la base de datos en PostgreSQL:

```sql
CREATE DATABASE foodstore;
```

### 2. Backend

```bash
# Ir al directorio del backend
cd backend

# Crear entorno virtual
python -m venv venv

# Activar entorno virtual
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales de PostgreSQL

# Ejecutar seed (crear datos iniciales)
python -m app.db.seed

# Iniciar servidor
uvicorn app.main:app --reload --port 9000
```

El backend estará disponible en: http://localhost:9000
Documentación API: http://localhost:9000/docs

### 3. Frontend

```bash
# Ir al directorio del frontend
cd frontend

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# El .env debe apuntar al backend: VITE_API_URL=http://localhost:9000/api/v1

# Iniciar servidor de desarrollo
npm run dev
```

El frontend estará disponible en: http://localhost:5173

## 👤 Usuarios de Prueba

Después de ejecutar el seed, puedes usar:

**Administrador:**
- Usuario: `admin`
- Contraseña: `admin123`

**Cliente:**
- Usuario: `cliente`
- Contraseña: `cliente123`

## 📁 Estructura del Proyecto

```
food-store/
├── backend/              # API REST con FastAPI
│   ├── app/
│   │   ├── core/        # Configuración, seguridad, UoW
│   │   ├── modules/     # Módulos de dominio
│   │   │   ├── auth/    # Autenticación
│   │   │   ├── usuarios/
│   │   │   ├── categorias/
│   │   │   ├── productos/
│   │   │   └── pedidos/
│   │   └── db/          # Seed y base de datos
│   └── requirements.txt
├── frontend/            # Aplicación React
│   ├── src/
│   │   ├── api/         # Cliente HTTP
│   │   ├── features/    # Módulos por feature
│   │   ├── stores/      # Estado global (Zustand)
│   │   └── types/       # Tipos TypeScript
│   └── package.json
└── README.md
```

## 🔧 Variables de Entorno

### Backend (.env)
```
DATABASE_URL=postgresql+psycopg2://usuario:contrasena@localhost:5432/foodstore
SECRET_KEY=tu-clave-secreta
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
FRONTEND_ORIGIN=http://localhost:5173
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:9000/api/v1
```

## 📝 Scripts Disponibles

### Backend
- `uvicorn app.main:app --reload` - Servidor de desarrollo
- `python -m app.db.seed` - Ejecutar seed de datos

### Frontend
- `npm run dev` - Servidor de desarrollo
- `npm run build` - Build para producción
- `npm run preview` - Preview del build

## 🎯 Próximos Pasos

- [ ] Completar página de catálogo con búsqueda y filtros
- [ ] Implementar carrito de compras
- [ ] Implementar checkout y creación de pedidos
- [ ] Implementar página "Mis Pedidos"
- [ ] Implementar panel de administración completo
- [ ] Agregar gestión de usuarios (admin)
- [ ] Agregar gestión de categorías y productos (admin)

## 📚 Tecnologías

**Backend:**
- FastAPI
- SQLModel
- PostgreSQL + psycopg2
- JWT (python-jose)
- Passlib + bcrypt

**Frontend:**
- React 18
- TypeScript
- Tailwind CSS
- React Router v6
- TanStack Query
- TanStack Form
- Zustand
- Axios

## 🐛 Solución de Problemas

### Error de conexión a PostgreSQL
- Verificar que PostgreSQL esté corriendo
- Verificar credenciales en `.env`
- Verificar que la base de datos `foodstore` exista

### Puerto ocupado
- Cambiar el puerto en el comando uvicorn: `--port 9001`
- O matar el proceso que usa el puerto

### Error de CORS
- Verificar que `FRONTEND_ORIGIN` en `.env` del backend coincida con la URL del frontend
- Verificar que el frontend use `withCredentials: true` en Axios

## 📄 Licencia

Proyecto educativo para la materia Programación IV - UTN