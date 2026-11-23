---
name: tanstack-integration
description: "Trigger: TanStack Query, useQuery, useMutation, TanStack Form, TanStack Table, invalidation, pagination. Implement TanStack Query for server state, Form for forms, and Table for data grids with pagination and sorting for Food Store."
license: Apache-2.0
metadata:
  author: food-store-tpi
  version: "1.0"
---

# TanStack Integration

Implement TanStack Query for server state, Form for forms, and Table for data grids.

## Activation Contract

Use when:
- Fetching data from API
- Submitting forms
- Displaying data tables with pagination/sorting
- Managing server state

## Hard Rules

- TanStack Query for all server data (useQuery, useMutation)
- TanStack Form for all forms with validation
- TanStack Table for data tables (headless, use with Tailwind)
- Invalidate queries after mutations to refresh data
- Use query keys consistently: ['resource', { params }]
- Handle loading, error, and empty states
- Pagination with skip/limit (backend handles it)
- No any types
- Manual validation for TanStack Form (no Zod/Yup)

## Decision Gates

| Need | Action |
|------|--------|
| Fetch data | Use useQuery with appropriate query key |
| Submit form | Use useMutation, invalidate related queries on success |
| Display table | Use useReactTable with column definitions |
| Paginate | Use skip/limit params, update on page change |
| Sort table | Add sorting state, pass to API if supported |
| Validate form | Use TanStack Form validators (onChange, onSubmit) |

## TanStack Query Setup

### QueryClient Configuration (main.tsx)

```typescript
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})

// In App component
<QueryClientProvider client={queryClient}>
  <App />
</QueryClientProvider>
```

## useQuery Examples

### Fetch Products with Pagination and Filters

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

// Usage in component
function ProductList() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const limit = 20

  const { data, isLoading, error } = useProducts({
    nombre: search || undefined,
    skip: page * limit,
    limit,
  })

  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error loading products</div>
  if (!data || data.items.length === 0) return <div>No products found</div>

  return (
    <div>
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Buscar productos..."
      />
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {data.items.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      
      <div className="flex justify-between items-center mt-4">
        <button
          onClick={() => setPage(p => Math.max(0, p - 1))}
          disabled={page === 0}
        >
          Anterior
        </button>
        <span>Página {page + 1}</span>
        <button
          onClick={() => setPage(p => p + 1)}
          disabled={(page + 1) * limit >= data.total}
        >
          Siguiente
        </button>
      </div>
    </div>
  )
}
```

### Fetch Single Order

```typescript
export function useOrder(id: number) {
  return useQuery({
    queryKey: ['orders', id],
    queryFn: () => ordersApi.getOrder(id),
    enabled: !!id, // Only fetch if id exists
  })
}
```

## useMutation Examples

### Create Product with Invalidation

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { catalogApi } from '@/api/catalog.api'
import type { ProductCreate } from '@/types'

export function useCreateProduct() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: ProductCreate) => catalogApi.createProduct(data),
    onSuccess: () => {
      // Invalidate products list to refresh
      queryClient.invalidateQueries({ queryKey: ['products'] })
    },
  })
}

// Usage in form
function CreateProductForm() {
  const createMutation = useCreateProduct()

  const form = useForm({
    defaultValues: {
      nombre: '',
      precio_base: 0,
      stock: 0,
    },
    onSubmit: async ({ value }) => {
      await createMutation.mutateAsync(value)
      // Success handling (redirect, toast, etc.)
    },
  })

  return (
    <form onSubmit={(e) => { e.preventDefault(); form.handleSubmit() }}>
      {/* Form fields */}
      <button type="submit" disabled={createMutation.isPending}>
        {createMutation.isPending ? 'Creando...' : 'Crear'}
      </button>
      {createMutation.isError && (
        <div className="text-red-500">
          Error: {createMutation.error.response?.data?.detail}
        </div>
      )}
    </form>
  )
}
```

### Update Order State

```typescript
export function useUpdateOrderState(orderId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (estado: string) =>
      ordersApi.changeOrderState(orderId, { estado: estado as any }),
    onSuccess: () => {
      // Invalidate both the specific order and the orders list
      queryClient.invalidateQueries({ queryKey: ['orders', orderId] })
      queryClient.invalidateQueries({ queryKey: ['orders'] })
    },
  })
}
```

## TanStack Form Examples

### Registration Form with Validation

```typescript
import { useForm } from '@tanstack/react-form'
import { useRegister } from '../hooks/useRegister'

export function RegisterForm() {
  const registerMutation = useRegister()

  const form = useForm({
    defaultValues: {
      username: '',
      email: '',
      password: '',
      full_name: '',
    },
    onSubmit: async ({ value }) => {
      await registerMutation.mutateAsync(value)
    },
  })

  return (
    <form onSubmit={(e) => { e.preventDefault(); form.handleSubmit() }}>
      <form.Field
        name="username"
        validators={{
          onChange: ({ value }) => {
            if (!value) return 'Usuario requerido'
            if (value.length < 3) return 'Mínimo 3 caracteres'
            return undefined
          },
        }}
      >
        {(field) => (
          <div>
            <label>Usuario</label>
            <input
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
            />
            {field.state.meta.isTouched && field.state.meta.errors.map((err, i) => (
              <span key={i} className="text-red-500 text-sm">{err}</span>
            ))}
          </div>
        )}
      </form.Field>

      <form.Field
        name="email"
        validators={{
          onChange: ({ value }) => {
            if (!value) return 'Email requerido'
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Email inválido'
            return undefined
          },
        }}
      >
        {(field) => (
          <div>
            <label>Email</label>
            <input
              type="email"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
            />
            {field.state.meta.isTouched && field.state.meta.errors.map((err, i) => (
              <span key={i} className="text-red-500 text-sm">{err}</span>
            ))}
          </div>
        )}
      </form.Field>

      <form.Field
        name="password"
        validators={{
          onChange: ({ value }) => {
            if (!value) return 'Contraseña requerida'
            if (value.length < 6) return 'Mínimo 6 caracteres'
            return undefined
          },
        }}
      >
        {(field) => (
          <div>
            <label>Contraseña</label>
            <input
              type="password"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
            />
            {field.state.meta.isTouched && field.state.meta.errors.map((err, i) => (
              <span key={i} className="text-red-500 text-sm">{err}</span>
            ))}
          </div>
        )}
      </form.Field>

      <form.Field
        name="full_name"
        validators={{
          onChange: ({ value }) => !value ? 'Nombre requerido' : undefined,
        }}
      >
        {(field) => (
          <div>
            <label>Nombre completo</label>
            <input
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
            />
            {field.state.meta.isTouched && field.state.meta.errors.map((err, i) => (
              <span key={i} className="text-red-500 text-sm">{err}</span>
            ))}
          </div>
        )}
      </form.Field>

      <button type="submit" disabled={registerMutation.isPending}>
        {registerMutation.isPending ? 'Registrando...' : 'Registrarse'}
      </button>

      {registerMutation.isError && (
        <div className="text-red-500">
          {registerMutation.error.response?.data?.detail}
        </div>
      )}
    </form>
  )
}
```

## TanStack Table Examples

### Products Table with Sorting

```typescript
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  createColumnHelper,
  SortingState,
} from '@tanstack/react-table'
import { useState } from 'react'
import { useProducts } from '../hooks/useProducts'
import type { Product } from '@/types'

const columnHelper = createColumnHelper<Product>()

const columns = [
  columnHelper.accessor('nombre', {
    header: 'Nombre',
    cell: (info) => info.getValue(),
  }),
  columnHelper.accessor('precio_base', {
    header: 'Precio',
    cell: (info) => `$${info.getValue().toFixed(2)}`,
  }),
  columnHelper.accessor('stock', {
    header: 'Stock',
    cell: (info) => info.getValue(),
  }),
  columnHelper.accessor('disponible', {
    header: 'Disponible',
    cell: (info) => (info.getValue() ? 'Sí' : 'No'),
  }),
]

export function ProductTable() {
  const [sorting, setSorting] = useState<SortingState>([])
  const { data, isLoading } = useProducts()

  const table = useReactTable({
    data: data?.items || [],
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  if (isLoading) return <div>Cargando...</div>

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          {table.getHeaderGroups().map(headerGroup => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map(header => (
                <th
                  key={header.id}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={header.column.getToggleSortingHandler()}
                >
                  <div className="flex items-center">
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )}
                    {{
                      asc: ' ↑',
                      desc: ' ↓',
                    }[header.column.getIsSorted() as string] ?? null}
                  </div>
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {table.getRowModel().rows.map(row => (
            <tr key={row.id} className="hover:bg-gray-50">
              {row.getVisibleCells().map(cell => (
                <td key={cell.id} className="px-6 py-4 whitespace-nowrap">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
```

### Orders Table for Admin

```typescript
import { useReactTable, getCoreRowModel, flexRender, createColumnHelper } from '@tanstack/react-table'
import { useAdminOrders } from '../hooks/useAdminOrders'

const columnHelper = createColumnHelper<Order>()

const columns = [
  columnHelper.accessor('id', {
    header: 'ID',
    cell: (info) => `#${info.getValue()}`,
  }),
  columnHelper.accessor('estado', {
    header: 'Estado',
    cell: (info) => (
      <span className={`px-2 py-1 rounded text-xs ${
        info.getValue() === 'PENDIENTE' ? 'bg-yellow-100 text-yellow-800' :
        info.getValue() === 'EN_PREPARACION' ? 'bg-blue-100 text-blue-800' :
        info.getValue() === 'ENTREGADO' ? 'bg-green-100 text-green-800' :
        'bg-red-100 text-red-800'
      }`}>
        {info.getValue()}
      </span>
    ),
  }),
  columnHelper.accessor('total', {
    header: 'Total',
    cell: (info) => `$${info.getValue().toFixed(2)}`,
  }),
  columnHelper.accessor('created_at', {
    header: 'Fecha',
    cell: (info) => new Date(info.getValue()).toLocaleDateString(),
  }),
  columnHelper.display({
    id: 'actions',
    header: 'Acciones',
    cell: (info) => (
      <div className="flex gap-2">
        <button className="text-blue-600 hover:underline">Ver</button>
        <button className="text-green-600 hover:underline">Cambiar estado</button>
      </div>
    ),
  }),
]

export function AdminOrdersTable() {
  const { data, isLoading } = useAdminOrders()

  const table = useReactTable({
    data: data?.items || [],
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  if (isLoading) return <div>Cargando pedidos...</div>

  return (
    <table className="min-w-full divide-y divide-gray-200">
      <thead className="bg-gray-50">
        {table.getHeaderGroups().map(headerGroup => (
          <tr key={headerGroup.id}>
            {headerGroup.headers.map(header => (
              <th key={header.id} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                {flexRender(header.column.columnDef.header, header.getContext())}
              </th>
            ))}
          </tr>
        ))}
      </thead>
      <tbody className="bg-white divide-y divide-gray-200">
        {table.getRowModel().rows.map(row => (
          <tr key={row.id}>
            {row.getVisibleCells().map(cell => (
              <td key={cell.id} className="px-6 py-4 whitespace-nowrap">
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
```

## Query Invalidation Patterns

### After Creating a Product
```typescript
queryClient.invalidateQueries({ queryKey: ['products'] })
```

### After Updating an Order
```typescript
queryClient.invalidateQueries({ queryKey: ['orders', orderId] }) // Specific order
queryClient.invalidateQueries({ queryKey: ['orders'] }) // Orders list
```

### After Changing User State
```typescript
queryClient.invalidateQueries({ queryKey: ['users'] })
```

## Execution Steps

1. Set up QueryClient in main.tsx with default options
2. Create useQuery hooks for each resource (products, categories, orders, users)
3. Create useMutation hooks for create/update/delete operations
4. Add query invalidation in mutation onSuccess callbacks
5. Implement pagination with skip/limit in useQuery hooks
6. Create TanStack Form components with manual validation
7. Create TanStack Table components with column definitions
8. Add sorting state to tables where needed
9. Handle loading, error, and empty states in all components

## Output Contract

Return:
- All API data fetched via TanStack Query
- Forms built with TanStack Form and manual validation
- Tables built with TanStack Table (headless) and Tailwind styling
- Query invalidation after mutations
- Pagination working with skip/limit
- Sorting working in tables
- Loading, error, and empty states handled
- No any types

## References

- TanStack Query documentation (https://tanstack.com/query)
- TanStack Form documentation (https://tanstack.com/form)
- TanStack Table documentation (https://tanstack.com/table)
- Backend API specification (pagination, filters)
