import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiUsuarios } from '@/api/usuarios.api'
import { useState, useMemo } from 'react'
import type { Usuario } from '@/types/usuarios'
import {
  useReactTable,
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  type SortingState,
} from '@tanstack/react-table'

export function AdminUsuarios() {
  const queryClient = useQueryClient()
  const [busqueda, setBusqueda] = useState('')
  const [sorting, setSorting] = useState<SortingState>([])

  const { data: usuariosData, isLoading } = useQuery({
    queryKey: ['admin-usuarios'],
    queryFn: () => apiUsuarios.obtenerTodosLosUsuarios({ limit: 100 }),
  })

  const activarMutation = useMutation({
    mutationFn: (usuarioId: number) => apiUsuarios.activarUsuario(usuarioId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-usuarios'] })
    },
  })

  const desactivarMutation = useMutation({
    mutationFn: (usuarioId: number) => apiUsuarios.desactivarUsuario(usuarioId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-usuarios'] })
    },
  })

  const usuarios = usuariosData?.items || []

  const columnHelper = createColumnHelper<Usuario>()

  const columns = useMemo(
    () => [
      columnHelper.accessor('username', {
        header: 'Usuario',
        cell: (info) => (
          <span className="font-medium text-gray-900">{info.getValue()}</span>
        ),
      }),
      columnHelper.accessor('email', {
        header: 'Email',
        cell: (info) => (
          <span className="text-gray-600">{info.getValue()}</span>
        ),
      }),
      columnHelper.accessor('role', {
        header: 'Rol',
        cell: (info) => {
          const role = info.getValue()
          return (
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium ${
                role === 'admin'
                  ? 'bg-purple-100 text-purple-800'
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              {role === 'admin' ? 'Administrador' : 'Cliente'}
            </span>
          )
        },
      }),
      columnHelper.accessor('disabled', {
        header: 'Estado',
        cell: (info) => {
          const disabled = info.getValue()
          return (
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium ${
                !disabled ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}
            >
              {!disabled ? 'Activo' : 'Inactivo'}
            </span>
          )
        },
      }),
      columnHelper.accessor('created_at', {
        header: 'Registrado',
        cell: (info) => (
          <span className="text-gray-600">
            {new Date(info.getValue()).toLocaleDateString('es-AR')}
          </span>
        ),
      }),
      columnHelper.display({
        id: 'acciones',
        header: 'Acciones',
        cell: (info) => {
          const usuario = info.row.original
          const isPending = activarMutation.isPending || desactivarMutation.isPending
          return (
            <div className="flex justify-end">
              {!usuario.disabled ? (
                <button
                  onClick={() => desactivarMutation.mutate(usuario.id)}
                  disabled={isPending}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 text-sm"
                >
                  {isPending ? 'Procesando...' : 'Desactivar'}
                </button>
              ) : (
                <button
                  onClick={() => activarMutation.mutate(usuario.id)}
                  disabled={isPending}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 text-sm"
                >
                  {isPending ? 'Procesando...' : 'Activar'}
                </button>
              )}
            </div>
          )
        },
      }),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activarMutation.isPending, desactivarMutation.isPending]
  )

  const table = useReactTable({
    data: usuarios,
    columns,
    state: {
      sorting,
      globalFilter: busqueda,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setBusqueda,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    globalFilterFn: (row, _columnId, filterValue: string) => {
      const search = String(filterValue).toLowerCase()
      const username = String(row.getValue('username') ?? '').toLowerCase()
      const email = String(row.getValue('email') ?? '').toLowerCase()
      return username.includes(search) || email.includes(search)
    },
  })

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Gestión de Usuarios</h1>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="border rounded-lg p-4 animate-pulse">
              <div className="bg-gray-200 h-6 rounded mb-2 w-1/4"></div>
              <div className="bg-gray-200 h-4 rounded mb-2"></div>
              <div className="bg-gray-200 h-4 rounded w-1/3"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Gestión de Usuarios</h1>
        <a href="/admin" className="text-blue-600 hover:underline">
          ← Volver al panel
        </a>
      </div>

      <div className="mb-6">
        <input
          type="text"
          placeholder="Buscar por nombre o email..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="w-full px-4 py-2 border rounded-lg"
        />
      </div>

      {usuarios.length === 0 ? (
        <div className="text-center py-12 text-gray-500">No hay usuarios</div>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className="px-4 py-3 text-left text-sm font-medium text-gray-500 cursor-pointer select-none hover:bg-gray-100 transition-colors"
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      <div className="flex items-center gap-1">
                        {flexRender(header.column.columnDef.header, header.getContext())}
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
            <tbody className="divide-y divide-gray-200 bg-white">
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3 text-sm">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
