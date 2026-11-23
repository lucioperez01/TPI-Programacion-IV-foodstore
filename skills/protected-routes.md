---
name: protected-routes
description: "Trigger: protected routes, route guards, role protection, authentication routes, React Router. Implement route protection with authentication and role-based access control using React Router for Food Store."
license: Apache-2.0
metadata:
  author: food-store-tpi
  version: "1.0"
---

# Protected Routes with React Router

Implement route protection with authentication and role-based access control.

## Activation Contract

Use when:
- Protecting routes from unauthenticated users
- Restricting admin routes to admin role
- Redirecting users based on authentication state
- Setting up route structure

## Hard Rules

- Public routes: login, register, catalog (no auth required)
- Protected client routes: cart, checkout, my orders (auth required, any role)
- Protected admin routes: dashboard, products, categories, orders, users (admin role required)
- Redirect to /login if not authenticated
- Redirect to / (catalog) if authenticated user tries to access /login or /register
- Redirect to / if non-admin tries to access admin routes
- Use React Router v6 with Outlet for nested routes
- Check auth state via useAuth hook
- No any types

## Decision Gates

| Need | Action |
|------|--------|
| Public route | No protection, accessible to all |
| Authenticated route | Wrap with ProtectedRoute component |
| Admin-only route | Wrap with AdminRoute component |
| Redirect authenticated user | Check auth state, redirect if authenticated |

## Route Structure

```typescript
// App.tsx
import { Routes, Route, Navigate } from 'react-router-dom'
import { Header } from '@/components/layout'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { AdminRoute } from '@/components/AdminRoute'

// Import pages
import { LoginPage, RegisterPage } from '@/features/auth'
import { CatalogPage } from '@/features/catalog'
import { CartPage } from '@/features/cart'
import { CheckoutPage, MyOrdersPage } from '@/features/orders'
import {
  DashboardPage,
  ProductsPage as AdminProductsPage,
  CategoriesPage as AdminCategoriesPage,
  OrdersPage as AdminOrdersPage,
  UsersPage,
} from '@/features/admin'

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<CatalogPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected client routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/orders" element={<MyOrdersPage />} />
          </Route>

          {/* Protected admin routes */}
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<DashboardPage />} />
            <Route path="/admin/products" element={<AdminProductsPage />} />
            <Route path="/admin/categories" element={<AdminCategoriesPage />} />
            <Route path="/admin/orders" element={<AdminOrdersPage />} />
            <Route path="/admin/users" element={<UsersPage />} />
          </Route>

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
```

## ProtectedRoute Component

```typescript
// components/ProtectedRoute.tsx
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/features/auth'

export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    // Redirect to login with return URL
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <Outlet />
}
```

## AdminRoute Component

```typescript
// components/AdminRoute.tsx
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/features/auth'

export function AdminRoute() {
  const { user, isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (user?.role !== 'admin') {
    // Redirect non-admin users to home
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
```

## Auth Route Redirect

```typescript
// features/auth/pages/LoginPage.tsx
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export function LoginPage() {
  const { isAuthenticated, user } = useAuth()
  const location = useLocation()

  // Redirect authenticated users away from login page
  if (isAuthenticated) {
    const from = (location.state as any)?.from?.pathname || '/'
    return <Navigate to={from} replace />
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow">
        <h2 className="text-3xl font-bold text-center">Iniciar sesión</h2>
        <LoginForm />
        <p className="text-center">
          ¿No tienes cuenta? <a href="/register">Regístrate</a>
        </p>
      </div>
    </div>
  )
}
```

## Header with Conditional Links

```typescript
// components/layout/Header.tsx
import { Link } from 'react-router-dom'
import { useAuth } from '@/features/auth'
import { useCartStore } from '@/stores/cartStore'

export function Header() {
  const { user, isAuthenticated, logout } = useAuth()
  const cartItems = useCartStore(state => state.items)
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)

  const handleLogout = async () => {
    await authApi.logout()
    logout()
  }

  return (
    <header className="bg-white shadow">
      <nav className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-blue-600">
            Food Store
          </Link>

          <div className="flex items-center gap-6">
            <Link to="/" className="text-gray-700 hover:text-blue-600">
              Catálogo
            </Link>

            {isAuthenticated ? (
              <>
                <Link to="/cart" className="relative text-gray-700 hover:text-blue-600">
                  Carrito
                  {cartCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </Link>
                <Link to="/orders" className="text-gray-700 hover:text-blue-600">
                  Mis pedidos
                </Link>

                {user?.role === 'admin' && (
                  <Link to="/admin" className="text-gray-700 hover:text-blue-600">
                    Admin
                  </Link>
                )}

                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-600">{user?.username}</span>
                  <button
                    onClick={handleLogout}
                    className="text-sm text-red-600 hover:underline"
                  >
                    Cerrar sesión
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-700 hover:text-blue-600">
                  Iniciar sesión
                </Link>
                <Link
                  to="/register"
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  )
}
```

## Login with Return URL

```typescript
// features/auth/components/LoginForm.tsx
import { useForm } from '@tanstack/react-form'
import { useLogin } from '../hooks/useLogin'
import { useLocation } from 'react-router-dom'
import { useState } from 'react'

export function LoginForm() {
  const loginMutation = useLogin()
  const location = useLocation()
  const [error, setError] = useState<string | null>(null)

  // Get return URL from location state
  const from = (location.state as any)?.from?.pathname || '/'

  const form = useForm({
    defaultValues: {
      username: '',
      password: '',
    },
    onSubmit: async ({ value }) => {
      try {
        setError(null)
        await loginMutation.mutateAsync({
          ...value,
          redirectTo: from, // Pass redirect URL to mutation
        })
      } catch (err: any) {
        setError(err.response?.data?.detail || 'Error al iniciar sesión')
      }
    },
  })

  return (
    <form onSubmit={(e) => { e.preventDefault(); form.handleSubmit() }}>
      {/* Form fields */}
      {error && <div className="text-red-500">{error}</div>}
      <button type="submit">Iniciar sesión</button>
    </form>
  )
}
```

## useLogin with Redirect

```typescript
// features/auth/hooks/useLogin.ts
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { authApi } from '@/api/auth.api'
import { useAuthStore } from '@/stores/authStore'
import { useNavigate } from 'react-router-dom'

export function useLogin() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { setUser } = useAuthStore()

  return useMutation({
    mutationFn: async ({ username, password, redirectTo }: {
      username: string
      password: string
      redirectTo?: string
    }) => {
      await authApi.login(username, password)
      const user = await authApi.getMe()
      return { user, redirectTo }
    },
    onSuccess: async ({ user, redirectTo }) => {
      setUser(user)
      await queryClient.invalidateQueries({ queryKey: ['auth'] })
      
      // Redirect to intended page or home
      if (user.role === 'admin' && !redirectTo) {
        navigate('/admin')
      } else {
        navigate(redirectTo || '/')
      }
    },
  })
}
```

## Execution Steps

1. Create ProtectedRoute component that checks isAuthenticated
2. Create AdminRoute component that checks both isAuthenticated and role === 'admin'
3. Add loading states to both components
4. Set up route structure in App.tsx with nested routes
5. Mark public routes (/, /login, /register)
6. Wrap client routes with ProtectedRoute
7. Wrap admin routes with AdminRoute
8. Add redirect logic in LoginPage for authenticated users
9. Update Header to show/hide links based on auth state and role
10. Pass return URL from ProtectedRoute to LoginPage via location state
11. Update useLogin to redirect to return URL after login

## Output Contract

Return:
- Public routes accessible without authentication
- Protected routes redirect to /login if not authenticated
- Admin routes redirect to / if user is not admin
- Loading states while checking authentication
- Return URL preservation (redirect back after login)
- Conditional header links based on auth state and role
- No any types

## References

- React Router v6 documentation
- Authentication flow specification
- Role permissions table
- Backend API specification (user roles)
