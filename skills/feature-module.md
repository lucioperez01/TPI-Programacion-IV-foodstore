---
name: feature-module
description: "Trigger: feature module, barrel exports, custom hooks, Zustand store, feature structure. Organize React frontend by features with barrel exports, TanStack Query hooks, and Zustand stores for Food Store."
license: Apache-2.0
metadata:
  author: food-store-tpi
  version: "1.0"
---

# Feature Module Pattern

Organize frontend by features with barrel exports, custom hooks wrapping TanStack Query, and Zustand stores.

## Activation Contract

Use when:
- Creating new feature (auth, catalog, cart, orders, admin)
- Adding hooks or components to existing feature
- Setting up state management

## Hard Rules

- Each feature has: hooks/, components/, pages/, index.ts
- Barrel export via index.ts re-exports public API
- Custom hooks wrap TanStack Query (useQuery, useMutation)
- Hooks handle loading, error, and data states
- Zustand stores for global state (auth, cart) with persist middleware
- Stores in global stores/ directory, not per-feature
- Components receive data via props, hooks handle data fetching
- Pages compose components and hooks
- No any types in TypeScript

## Decision Gates

| Need | Action |
|------|--------|
| Feature data fetching | Create hook in features/{feature}/hooks/ |
| Global state | Create store in stores/ |
| Reusable component | Place in features/{feature}/components/ |
| Page/view | Create in features/{feature}/pages/ |
| Export feature API | Add to features/{feature}/index.ts |

## Feature Structure Example

```
features/
  auth/
    hooks/
      useAuth.ts          # Get current user
      useLogin.ts         # Login mutation
      useRegister.ts      # Register mutation
    components/
      LoginForm.tsx
      RegisterForm.tsx
    pages/
      LoginPage.tsx
      RegisterPage.tsx
    index.ts              # Barrel export
```

## Barrel Export (features/auth/index.ts)

```typescript
// Hooks
export { useAuth } from './hooks/useAuth'
export { useLogin } from './hooks/useLogin'
export { useRegister } from './hooks/useRegister'

// Components
export { LoginForm } from './components/LoginForm'
export { RegisterForm } from './components/RegisterForm'

// Pages
export { LoginPage } from './pages/LoginPage'
export { RegisterPage } from './pages/RegisterPage'
```

## Custom Hooks with TanStack Query

### useAuth (features/auth/hooks/useAuth.ts)

```typescript
import { useQuery } from '@tanstack/react-query'
import { authApi } from '@/api/auth.api'
import { useAuthStore } from '@/stores/authStore'

export function useAuth() {
  const { user, setUser, clearUser } = useAuthStore()

  const { data, isLoading, error } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: authApi.getMe,
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
  })

  // Sync with store
  if (data && !user) {
    setUser(data)
  }

  return {
    user: user || data,
    isLoading,
    isAuthenticated: !!user || !!data,
    error,
    logout: () => {
      clearUser()
    },
  }
}
```

### useLogin (features/auth/hooks/useLogin.ts)

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { authApi } from '@/api/auth.api'
import { useAuthStore } from '@/stores/authStore'
import { useNavigate } from 'react-router-dom'

export function useLogin() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { setUser } = useAuthStore()

  return useMutation({
    mutationFn: ({ username, password }: { username: string; password: string }) =>
      authApi.login(username, password),
    onSuccess: async () => {
      // Fetch user after login
      const user = await authApi.getMe()
      setUser(user)
      
      // Invalidate auth queries
      await queryClient.invalidateQueries({ queryKey: ['auth'] })
      
      // Redirect based on role
      if (user.role === 'admin') {
        navigate('/admin')
      } else {
        navigate('/')
      }
    },
  })
}
```

### useRegister (features/auth/hooks/useRegister.ts)

```typescript
import { useMutation } from '@tanstack/react-query'
import { authApi } from '@/api/auth.api'
import type { RegisterData } from '@/types'

export function useRegister() {
  return useMutation({
    mutationFn: (data: RegisterData) => authApi.register(data),
  })
}
```

### useProducts (features/catalog/hooks/useProducts.ts)

```typescript
import { useQuery } from '@tanstack/react-query'
import { catalogApi } from '@/api/catalog.api'

export function useProducts(params?: {
  nombre?: string
  categoria_id?: number
  skip?: number
  limit?: number
}) {
  return useQuery({
    queryKey: ['products', params],
    queryFn: () => catalogApi.getProducts(params),
    staleTime: 1000 * 60 * 2, // 2 minutes
  })
}
```

### useCategories (features/catalog/hooks/useCategories.ts)

```typescript
import { useQuery } from '@tanstack/react-query'
import { catalogApi } from '@/api/catalog.api'

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: catalogApi.getCategories,
    staleTime: 1000 * 60 * 10, // 10 minutes
  })
}
```

### useCreateOrder (features/orders/hooks/useCreateOrder.ts)

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ordersApi } from '@/api/orders.api'
import type { OrderCreate } from '@/types'
import { useNavigate } from 'react-router-dom'

export function useCreateOrder() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (data: OrderCreate) => ordersApi.createOrder(data),
    onSuccess: () => {
      // Invalidate orders and cart
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      navigate('/orders')
    },
  })
}
```

### useOrders (features/orders/hooks/useOrders.ts)

```typescript
import { useQuery } from '@tanstack/react-query'
import { ordersApi } from '@/api/orders.api'

export function useOrders(params?: {
  estado?: string
  skip?: number
  limit?: number
}) {
  return useQuery({
    queryKey: ['orders', params],
    queryFn: () => ordersApi.getOrders(params),
  })
}
```

## Zustand Stores

### Auth Store (stores/authStore.ts)

```typescript
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types'

interface AuthState {
  user: User | null
  setUser: (user: User) => void
  clearUser: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      clearUser: () => set({ user: null }),
    }),
    {
      name: 'auth-storage',
    }
  )
)
```

### Cart Store (stores/cartStore.ts)

```typescript
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Product } from '@/types'

interface CartItem {
  product: Product
  quantity: number
}

interface CartState {
  items: CartItem[]
  addItem: (product: Product, quantity?: number) => void
  removeItem: (productId: number) => void
  updateQuantity: (productId: number, quantity: number) => void
  clearCart: () => void
  getTotal: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      
      addItem: (product, quantity = 1) => {
        const items = get().items
        const existing = items.find(item => item.product.id === product.id)
        
        if (existing) {
          set({
            items: items.map(item =>
              item.product.id === product.id
                ? { ...item, quantity: item.quantity + quantity }
                : item
            ),
          })
        } else {
          set({ items: [...items, { product, quantity }] })
        }
      },
      
      removeItem: (productId) => {
        set({ items: get().items.filter(item => item.product.id !== productId) })
      },
      
      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId)
          return
        }
        
        set({
          items: get().items.map(item =>
            item.product.id === productId ? { ...item, quantity } : item
          ),
        })
      },
      
      clearCart: () => set({ items: [] }),
      
      getTotal: () => {
        return get().items.reduce(
          (total, item) => total + item.product.precio_base * item.quantity,
          0
        )
      },
    }),
    {
      name: 'cart-storage',
    }
  )
)
```

## Component Example

### LoginForm (features/auth/components/LoginForm.tsx)

```typescript
import { useForm } from '@tanstack/react-form'
import { useLogin } from '../hooks/useLogin'
import { useState } from 'react'

export function LoginForm() {
  const loginMutation = useLogin()
  const [error, setError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: {
      username: '',
      password: '',
    },
    onSubmit: async ({ value }) => {
      try {
        setError(null)
        await loginMutation.mutateAsync(value)
      } catch (err: any) {
        setError(err.response?.data?.detail || 'Error al iniciar sesión')
      }
    },
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        form.handleSubmit()
      }}
      className="space-y-4"
    >
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded">{error}</div>
      )}

      <form.Field
        name="username"
        validators={{
          onChange: ({ value }) => !value ? 'Usuario requerido' : undefined,
        }}
      >
        {(field) => (
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Usuario
            </label>
            <input
              type="text"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
            {field.state.meta.errors.map((error, i) => (
              <p key={i} className="text-red-500 text-sm mt-1">{error}</p>
            ))}
          </div>
        )}
      </form.Field>

      <form.Field
        name="password"
        validators={{
          onChange: ({ value }) => !value ? 'Contraseña requerida' : undefined,
        }}
      >
        {(field) => (
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Contraseña
            </label>
            <input
              type="password"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
            {field.state.meta.errors.map((error, i) => (
              <p key={i} className="text-red-500 text-sm mt-1">{error}</p>
            ))}
          </div>
        )}
      </form.Field>

      <button
        type="submit"
        disabled={loginMutation.isPending}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
      >
        {loginMutation.isPending ? 'Iniciando sesión...' : 'Iniciar sesión'}
      </button>
    </form>
  )
}
```

## Page Example

### LoginPage (features/auth/pages/LoginPage.tsx)

```typescript
import { Link } from 'react-router-dom'
import { LoginForm } from '../components/LoginForm'

export function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow">
        <div>
          <h2 className="text-3xl font-bold text-center text-gray-900">
            Iniciar sesión
          </h2>
        </div>
        
        <LoginForm />
        
        <p className="text-center text-sm text-gray-600">
          ¿No tienes cuenta?{' '}
          <Link to="/register" className="text-blue-600 hover:underline">
            Regístrate
          </Link>
        </p>
      </div>
    </div>
  )
}
```

## Execution Steps

1. Create stores/authStore.ts with user state and persist
2. Create stores/cartStore.ts with cart items and persist
3. For each feature (auth, catalog, cart, orders, admin):
   - Create hooks/ directory with TanStack Query hooks
   - Create components/ directory with UI components
   - Create pages/ directory with page components
   - Create index.ts barrel export
4. Implement auth feature (login, register, useAuth)
5. Implement catalog feature (products, categories, search)
6. Implement cart feature (add, remove, update quantity)
7. Implement orders feature (create, list, detail)
8. Implement admin feature (dashboard, products, categories, orders, users)

## Output Contract

Return:
- Feature-organized structure with barrel exports
- Custom hooks wrapping TanStack Query
- Zustand stores with persist middleware
- TypeScript types throughout (no any)
- Components receive data via props
- Pages compose components and hooks
- Proper error handling and loading states

## References

- TanStack Query documentation
- Zustand documentation
- TanStack Form documentation
- React component composition patterns
