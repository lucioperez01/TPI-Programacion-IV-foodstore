# Food Store - Frontend

Frontend de la aplicación Food Store construido con React + TypeScript + Tailwind CSS.

## Características

- ✅ React 18 con TypeScript (strict mode)
- ✅ Tailwind CSS para estilos
- ✅ React Router v6 para navegación
- ✅ TanStack Query para manejo de estado del servidor
- ✅ TanStack Form para formularios
- ✅ TanStack Table para tablas
- ✅ Zustand para estado global (autenticación y carrito)
- ✅ Axios con cookies HttpOnly
- ✅ Rutas protegidas por autenticación y rol

## Requisitos

- Node.js 18+
- pnpm (recomendado) o npm

## Instalación

```bash
# Instalar dependencias
pnpm install

# O con npm
npm install
```

## Configuración

Copiar `.env.example` a `.env` y ajustar la URL de la API:

```bash
cp .env.example .env
```

El archivo `.env` debe contener:

```
VITE_API_URL=http://localhost:9000/api/v1
```

## Desarrollo

```bash
# Iniciar servidor de desarrollo
pnpm dev

# O con npm
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

## Build

```bash
# Construir para producción
pnpm build

# O con npm
npm run build
```

## Estructura del Proyecto

```
frontend/
├── src/
│   ├── api/                    # Cliente HTTP y APIs por dominio
│   │   ├── cliente.ts         # Instancia de Axios configurada
│   │   ├── auth.api.ts        # API de autenticación
│   │   ├── catalogo.api.ts    # API de categorías y productos
│   │   ├── pedidos.api.ts     # API de pedidos
│   │   └── admin.api.ts       # API de administración
│   ├── features/              # Módulos por feature
│   │   ├── autenticacion/     # Login, registro, autenticación
│   │   ├── catalogo/          # Listado y detalle de productos
│   │   ├── carrito/           # Carrito de compras
│   │   ├── pedidos/           # Checkout y mis pedidos
│   │   └── admin/             # Panel de administración
│   ├── stores/                # Estado global con Zustand
│   │   ├── autenticacion.store.ts
│   │   └── carrito.store.ts
│   ├── types/                 # Tipos TypeScript
│   │   ├── autenticacion.ts
│   │   ├── catalogo.ts
│   │   └── pedidos.ts
│   ├── App.tsx                # Componente raíz con rutas
│   ├── main.tsx               # Punto de entrada
│   └── index.css              # Estilos globales y Tailwind
├── .env                       # Variables de entorno (no commitear)
├── .env.example              # Ejemplo de variables de entorno
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── vite.config.ts
```

## Rutas

### Rutas Públicas
- `/` - Catálogo de productos
- `/login` - Inicio de sesión
- `/registro` - Registro de usuario

### Rutas Protegidas (Cliente)
- `/carrito` - Carrito de compras
- `/checkout` - Finalizar compra
- `/mis-pedidos` - Historial de pedidos

### Rutas Protegidas (Admin)
- `/admin` - Panel de administración

## Tecnologías

- **React 18**: Librería UI
- **TypeScript**: Tipado estático
- **Tailwind CSS**: Framework CSS utility-first
- **React Router v6**: Enrutamiento
- **TanStack Query**: Manejo de estado del servidor
- **TanStack Form**: Manejo de formularios
- **TanStack Table**: Manejo de tablas
- **Zustand**: Estado global ligero
- **Axios**: Cliente HTTP

## Variables de Entorno

- `VITE_API_URL`: URL base de la API backend (default: `http://localhost:9000/api/v1`)