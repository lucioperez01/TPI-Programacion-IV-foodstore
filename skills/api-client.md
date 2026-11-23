---
name: api-client
description: "Trigger: API client, Axios instance, interceptor, 401 handler, withCredentials, domain separation. Set up Axios client with authentication interceptor and domain-separated API modules for Food Store."
license: Apache-2.0
metadata:
  author: food-store-tpi
  version: "1.0"
---

# API Client with Axios

Set up Axios instance with credentials, 401 interceptor, and domain-separated API modules.

## Activation Contract

Use when:
- Making HTTP requests to backend
- Adding new API endpoints
- Handling authentication errors

## Hard Rules

- Single Axios instance with baseURL from VITE_API_URL
- withCredentials: true (sends HttpOnly cookies automatically)
- 401 response interceptor redirects to login or clears auth state
- API modules separated by domain (auth, catalog, orders, admin)
- No axios calls outside api/ directory (use hooks instead)
- TypeScript types for all request/response data
- Error handling with specific error types
- No token management in frontend (cookie handles it)

## Decision Gates

| Need | Action |
|------|--------|
| New API endpoint | Add to appropriate domain file (auth.api.ts, etc.) |
| Handle 401 | Interceptor clears auth state and redirects to login |
| Handle 403 | Return error to hook, let component show message |
| Handle 404 | Return error to hook, let component show not found |
| Handle 409 | Return error to hook, let component show duplicate error |

## Axios Instance (api/client.ts)

```typescript
import axios from 'axios'
import { useAuthStore } from '@/stores/authStore'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Response interceptor for 401 handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear auth state
      useAuthStore.getState().logout()
      
      // Redirect to login if not already there
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default apiClient
```

## API Types (types/index.ts)

```typescript
// User types
export interface User {
  id: number
  username: string
  email: string
  full_name: string
  role: 'user' | 'admin'
}

export interface RegisterData {
  username: string
  email: string
  password: string
  full_name: string
}

// Category types
export interface Category {
  id: number
  nombre: string
  descripcion: string
  activo: boolean
}

export interface CategoryCreate {
  nombre: string
  descripcion?: string
}

export interface CategoryUpdate {
  nombre?: string
  descripcion?: string
}

// Product types
export interface Product {
  id: number
  categoria_id: number
  nombre: string
  descripcion: string
  precio_base: number
  imagen_url: string
  stock: number
  disponible: boolean
  activo: boolean
}

export interface ProductCreate {
  categoria_id: number
  nombre: string
  descripcion?: string
  precio_base: number
  imagen_url?: string
  stock?: number
  disponible?: boolean
}

export interface ProductUpdate {
  categoria_id?: number
  nombre?: string
  descripcion?: string
  precio_base?: number
  imagen_url?: string
  stock?: number
  disponible?: boolean
}

export interface ProductStockUpdate {
  stock: number
  disponible?: boolean
}

// Order types
export interface OrderItem {
  producto_id: number
  cantidad: number
}

export interface OrderCreate {
  forma_pago: 'EFECTIVO' | 'TRANSFERENCIA'
  direccion_entrega: string
  notas?: string
  items: OrderItem[]
}

export interface OrderItemRead {
  id: number
  producto_id: number
  cantidad: number
  nombre_producto: string
  precio_unitario: number
  subtotal: number
}

export interface Order {
  id: number
  usuario_id: number
  estado: 'PENDIENTE' | 'EN_PREPARACION' | 'ENTREGADO' | 'CANCELADO'
  forma_pago: 'EFECTIVO' | 'TRANSFERENCIA'
  direccion_entrega: string
  notas: string | null
  total: number
  created_at: string
  updated_at: string
  items: OrderItemRead[]
}

export interface ChangeStateData {
  estado: 'EN_PREPARACION' | 'ENTREGADO' | 'CANCELADO'
}

export interface OrderSummary {
  total_pedidos: number
  pendientes: number
  en_preparacion: number
  entregados: number
  cancelados: number
  total_ventas: number
}

// Pagination
export interface PaginatedResponse<T> {
  total: number
  items: T[]
}

// Error response
export interface ApiError {
  detail: string
}
```

## Auth API (api/auth.api.ts)

```typescript
import apiClient from './client'
import type { User, RegisterData } from '@/types'

export const authApi = {
  register: async (data: RegisterData): Promise<User> => {
    const response = await apiClient.post<User>('/auth/register', data)
    return response.data
  },

  login: async (username: string, password: string): Promise<void> => {
    const formData = new URLSearchParams()
    formData.append('username', username)
    formData.append('password', password)
    
    await apiClient.post('/auth/token', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout')
  },

  getMe: async (): Promise<User> => {
    const response = await apiClient.get<User>('/auth/me')
    return response.data
  },
}
```

## Catalog API (api/catalog.api.ts)

```typescript
import apiClient from './client'
import type { Category, Product, CategoryCreate, CategoryUpdate, ProductCreate, ProductUpdate, ProductStockUpdate, PaginatedResponse } from '@/types'

export const catalogApi = {
  // Categories
  getCategories: async (): Promise<Category[]> => {
    const response = await apiClient.get<Category[]>('/categorias/')
    return response.data
  },

  getCategory: async (id: number): Promise<Category> => {
    const response = await apiClient.get<Category>(`/categorias/${id}`)
    return response.data
  },

  createCategory: async (data: CategoryCreate): Promise<Category> => {
    const response = await apiClient.post<Category>('/categorias/', data)
    return response.data
  },

  updateCategory: async (id: number, data: CategoryUpdate): Promise<Category> => {
    const response = await apiClient.put<Category>(`/categorias/${id}`, data)
    return response.data
  },

  deleteCategory: async (id: number): Promise<void> => {
    await apiClient.delete(`/categorias/${id}`)
  },

  // Products
  getProducts: async (params?: {
    nombre?: string
    categoria_id?: number
    skip?: number
    limit?: number
  }): Promise<PaginatedResponse<Product>> => {
    const response = await apiClient.get<PaginatedResponse<Product>>('/productos/', { params })
    return response.data
  },

  getProduct: async (id: number): Promise<Product> => {
    const response = await apiClient.get<Product>(`/productos/${id}`)
    return response.data
  },

  createProduct: async (data: ProductCreate): Promise<Product> => {
    const response = await apiClient.post<Product>('/productos/', data)
    return response.data
  },

  updateProduct: async (id: number, data: ProductUpdate): Promise<Product> => {
    const response = await apiClient.put<Product>(`/productos/${id}`, data)
    return response.data
  },

  updateProductStock: async (id: number, data: ProductStockUpdate): Promise<Product> => {
    const response = await apiClient.patch<Product>(`/productos/${id}/stock`, data)
    return response.data
  },

  deleteProduct: async (id: number): Promise<void> => {
    await apiClient.delete(`/productos/${id}`)
  },
}
```

## Orders API (api/orders.api.ts)

```typescript
import apiClient from './client'
import type { Order, OrderCreate, ChangeStateData, PaginatedResponse } from '@/types'

export const ordersApi = {
  createOrder: async (data: OrderCreate): Promise<Order> => {
    const response = await apiClient.post<Order>('/pedidos/', data)
    return response.data
  },

  getOrders: async (params?: {
    estado?: string
    skip?: number
    limit?: number
  }): Promise<PaginatedResponse<Order>> => {
    const response = await apiClient.get<PaginatedResponse<Order>>('/pedidos/', { params })
    return response.data
  },

  getOrder: async (id: number): Promise<Order> => {
    const response = await apiClient.get<Order>(`/pedidos/${id}`)
    return response.data
  },

  changeOrderState: async (id: number, data: ChangeStateData): Promise<Order> => {
    const response = await apiClient.patch<Order>(`/pedidos/${id}/estado`, data)
    return response.data
  },
}
```

## Admin API (api/admin.api.ts)

```typescript
import apiClient from './client'
import type { User, OrderSummary, PaginatedResponse, Order } from '@/types'

export const adminApi = {
  // Users
  getUsers: async (params?: {
    skip?: number
    limit?: number
  }): Promise<PaginatedResponse<User>> => {
    const response = await apiClient.get<PaginatedResponse<User>>('/usuarios/', { params })
    return response.data
  },

  activateUser: async (id: number): Promise<User> => {
    const response = await apiClient.patch<User>(`/usuarios/${id}/activate`)
    return response.data
  },

  deactivateUser: async (id: number): Promise<User> => {
    const response = await apiClient.patch<User>(`/usuarios/${id}/deactivate`)
    return response.data
  },

  // Orders (admin sees all)
  getAllOrders: async (params?: {
    estado?: string
    skip?: number
    limit?: number
  }): Promise<PaginatedResponse<Order>> => {
    const response = await apiClient.get<PaginatedResponse<Order>>('/pedidos/', { params })
    return response.data
  },

  // Summary
  getOrderSummary: async (): Promise<OrderSummary> => {
    const response = await apiClient.get<OrderSummary>('/pedidos/resumen')
    return response.data
  },
}
```

## Execution Steps

1. Install Axios: `pnpm add axios`
2. Create api/client.ts with Axios instance and interceptor
3. Create types/index.ts with all TypeScript interfaces
4. Create api/auth.api.ts with auth endpoints
5. Create api/catalog.api.ts with categories and products endpoints
6. Create api/orders.api.ts with order endpoints
7. Create api/admin.api.ts with admin-specific endpoints
8. Configure withCredentials: true for cookie handling
9. Test 401 interceptor clears auth state and redirects

## Output Contract

Return:
- Axios instance with baseURL from env
- withCredentials enabled
- 401 interceptor handling auth errors
- Domain-separated API modules (auth, catalog, orders, admin)
- TypeScript types for all request/response data
- No direct axios calls outside api/ directory
- Proper error handling

## References

- Axios documentation (https://axios-http.com/)
- Backend API specification (endpoints, schemas, error codes)
- Cookie authentication flow (HttpOnly, no token in frontend)
