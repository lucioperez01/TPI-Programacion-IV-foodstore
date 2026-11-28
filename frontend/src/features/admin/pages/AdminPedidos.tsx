import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiPedidos } from '@/api/pedidos.api'
import { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { Pedido } from '@/types/pedidos'
import {
  useReactTable,
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  type SortingState,
} from '@tanstack/react-table'

export function AdminPedidos() {
  const [searchParams] = useSearchParams()
  const estadoInicial = searchParams.get('estado') || undefined

  const [estadoFiltro, setEstadoFiltro] = useState<string | undefined>(estadoInicial)
  const [sorting, setSorting] = useState<SortingState>([])
  const queryClient = useQueryClient()

  const { data: pedidosData, isLoading } = useQuery({
    queryKey: ['admin-pedidos', estadoFiltro],
    queryFn: () =>
      apiPedidos.obtenerTodosLosPedidos({
        estado: estadoFiltro,
        limit: 100,
      }),
  })

  const cambiarEstadoMutation = useMutation({
    mutationFn: ({ pedidoId, estado }: { pedidoId: number; estado: string }) =>
      apiPedidos.cambiarEstado(pedidoId, estado),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-pedidos'] })
      queryClient.invalidateQueries({ queryKey: ['admin-resumen'] })
    },
  })

  const pedidos = pedidosData?.items || []

  const getColorEstado = (estado: string) => {
    switch (estado) {
      case 'PENDIENTE':
        return 'bg-yellow-100 text-yellow-800'
      case 'EN_PREPARACION':
        return 'bg-blue-100 text-blue-800'
      case 'ENTREGADO':
        return 'bg-green-100 text-green-800'
      case 'CANCELADO':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getTransicionesDisponibles = (estado: string): string[] => {
    switch (estado) {
      case 'PENDIENTE':
        return ['EN_PREPARACION', 'CANCELADO']
      case 'EN_PREPARACION':
        return ['ENTREGADO', 'CANCELADO']
      default:
        return []
    }
  }

  const getLabelTransicion = (estado: string): string => {
    switch (estado) {
      case 'EN_PREPARACION':
        return 'Iniciar preparación'
      case 'ENTREGADO':
        return 'Marcar como entregado'
      case 'CANCELADO':
        return 'Cancelar pedido'
      default:
        return estado
    }
  }

  const columnHelper = createColumnHelper<Pedido>()

  const columns = useMemo(
    () => [
      columnHelper.accessor('id', {
        header: 'Pedido #',
        cell: (info) => (
          <span className="font-bold text-gray-900">#{info.getValue()}</span>
        ),
      }),
      columnHelper.accessor('usuario_id', {
        header: 'Usuario ID',
        cell: (info) => <span className="text-gray-600">{info.getValue()}</span>,
      }),
      columnHelper.accessor('created_at', {
        header: 'Fecha',
        cell: (info) => (
          <span className="text-gray-600 whitespace-nowrap">
            {new Date(info.getValue()).toLocaleString('es-AR')}
          </span>
        ),
      }),
      columnHelper.accessor('estado', {
        header: 'Estado',
        cell: (info) => {
          const estado = info.getValue()
          return (
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${getColorEstado(
                estado
              )}`}
            >
              {estado}
            </span>
          )
        },
      }),
      columnHelper.accessor('items', {
        header: 'Productos',
        enableSorting: false,
        cell: (info) => {
          const items = info.getValue()
          return (
            <div className="space-y-1">
              {items.map((item) => (
                <div key={item.id} className="text-sm">
                  <span className="text-gray-700">
                    {item.cantidad}x {item.nombre_producto}
                  </span>
                  <span className="text-gray-500 ml-1">${item.subtotal.toFixed(2)}</span>
                </div>
              ))}
            </div>
          )
        },
      }),
      columnHelper.accessor('forma_pago', {
        header: 'Forma de pago',
        cell: (info) => <span className="text-gray-600">{info.getValue()}</span>,
      }),
      columnHelper.accessor('direccion_entrega', {
        header: 'Dirección',
        enableSorting: false,
        cell: (info) => (
          <span className="text-gray-600 text-xs">{info.getValue()}</span>
        ),
      }),
      columnHelper.accessor('total', {
        header: 'Total',
        cell: (info) => (
          <span className="font-bold text-gray-900">${info.getValue().toFixed(2)}</span>
        ),
      }),
      columnHelper.display({
        id: 'acciones',
        header: 'Acciones',
        cell: (info) => {
          const pedido = info.row.original
          const transiciones = getTransicionesDisponibles(pedido.estado)

          if (transiciones.length === 0) {
            return <span className="text-gray-400 text-xs">—</span>
          }

          return (
            <div className="flex gap-2 flex-wrap">
              {transiciones.map((estado) => (
                <button
                  key={estado}
                  onClick={() =>
                    cambiarEstadoMutation.mutate({
                      pedidoId: pedido.id,
                      estado,
                    })
                  }
                  disabled={cambiarEstadoMutation.isPending}
                  className={`px-3 py-1.5 rounded-lg font-medium disabled:opacity-50 text-xs ${
                    estado === 'CANCELADO'
                      ? 'bg-red-600 text-white hover:bg-red-700'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {cambiarEstadoMutation.isPending
                    ? 'Procesando...'
                    : getLabelTransicion(estado)}
                </button>
              ))}
            </div>
          )
        },
      }),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cambiarEstadoMutation.isPending]
  )

  const table = useReactTable({
    data: pedidos,
    columns,
    state: {
      sorting,
    },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Gestión de Pedidos</h1>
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
        <h1 className="text-3xl font-bold">Gestión de Pedidos</h1>
        <a href="/admin" className="text-blue-600 hover:underline">
          ← Volver al panel
        </a>
      </div>

      <div className="mb-6 flex gap-4">
        <select
          value={estadoFiltro || ''}
          onChange={(e) => setEstadoFiltro(e.target.value || undefined)}
          className="px-4 py-2 border rounded-lg"
        >
          <option value="">Todos los estados</option>
          <option value="PENDIENTE">Pendientes</option>
          <option value="EN_PREPARACION">En preparación</option>
          <option value="ENTREGADO">Entregados</option>
          <option value="CANCELADO">Cancelados</option>
        </select>
      </div>

      {pedidos.length === 0 ? (
        <div className="text-center py-12 text-gray-500">No hay pedidos</div>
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
                    <td key={cell.id} className="px-4 py-3 text-sm align-top">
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
