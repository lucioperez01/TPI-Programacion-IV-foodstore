import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiPedidos } from '@/api/pedidos.api'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'

export function AdminPedidos() {
  const [searchParams] = useSearchParams()
  const estadoInicial = searchParams.get('estado') || undefined
  
  const [estadoFiltro, setEstadoFiltro] = useState<string | undefined>(estadoInicial)
  const queryClient = useQueryClient()

  // Obtener todos los pedidos
  const { data: pedidosData, isLoading } = useQuery({
    queryKey: ['admin-pedidos', estadoFiltro],
    queryFn: () => apiPedidos.obtenerTodosLosPedidos({
      estado: estadoFiltro,
      limit: 100,
    }),
  })

  // Mutación para cambiar estado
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
        <a
          href="/admin"
          className="text-blue-600 hover:underline"
        >
          ← Volver al panel
        </a>
      </div>

      {/* Filtros */}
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

      {/* Lista de pedidos */}
      {pedidos.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          No hay pedidos
        </div>
      ) : (
        <div className="space-y-4">
          {pedidos.map((pedido) => {
            const transiciones = getTransicionesDisponibles(pedido.estado)
            
            return (
              <div key={pedido.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg">Pedido #{pedido.id}</h3>
                    <p className="text-sm text-gray-600">
                      Usuario ID: {pedido.usuario_id}
                    </p>
                    <p className="text-sm text-gray-600">
                      {new Date(pedido.created_at).toLocaleString('es-AR')}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${getColorEstado(
                      pedido.estado
                    )}`}
                  >
                    {pedido.estado}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  {pedido.items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span>
                        {item.cantidad}x {item.nombre_producto}
                      </span>
                      <span className="text-gray-600">${item.subtotal.toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-center pt-4 border-t mb-4">
                  <div className="text-sm text-gray-600">
                    <p>Forma de pago: {pedido.forma_pago}</p>
                    <p>Dirección: {pedido.direccion_entrega}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Total</p>
                    <p className="text-2xl font-bold">${pedido.total.toFixed(2)}</p>
                  </div>
                </div>

                {/* Botones de cambio de estado */}
                {transiciones.length > 0 && (
                  <div className="flex gap-2 pt-4 border-t">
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
                        className={`px-4 py-2 rounded-lg font-medium disabled:opacity-50 ${
                          estado === 'CANCELADO'
                            ? 'bg-red-600 text-white hover:bg-red-700'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                      >
                        {cambiarEstadoMutation.isPending
                          ? 'Procesando...'
                          : estado === 'EN_PREPARACION'
                          ? 'Iniciar preparación'
                          : estado === 'ENTREGADO'
                          ? 'Marcar como entregado'
                          : 'Cancelar pedido'}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
