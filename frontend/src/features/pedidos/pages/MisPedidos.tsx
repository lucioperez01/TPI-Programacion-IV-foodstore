import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiPedidos } from '@/api/pedidos.api'
import { useState } from 'react'

export function MisPedidos() {
  const queryClient = useQueryClient()
  const [pedidoSeleccionado, setPedidoSeleccionado] = useState<number | null>(null)

  // Obtener pedidos del usuario
  const { data: pedidosData, isLoading } = useQuery({
    queryKey: ['mis-pedidos'],
    queryFn: () => apiPedidos.obtenerMisPedidos({ limit: 100 }),
  })

  // Mutación para cancelar pedido
  const cancelMutation = useMutation({
    mutationFn: (pedidoId: number) => apiPedidos.cancelarPedido(pedidoId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mis-pedidos'] })
      setPedidoSeleccionado(null)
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

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Mis Pedidos</h1>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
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

  if (pedidos.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-3xl font-bold mb-4">Mis Pedidos</h1>
        <p className="text-gray-600 mb-8">No tienes pedidos aún</p>
        <a
          href="/"
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
        >
          Ir al catálogo
        </a>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Mis Pedidos</h1>

      <div className="space-y-4">
        {pedidos.map((pedido) => (
          <div key={pedido.id} className="border rounded-lg p-4">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-bold text-lg">Pedido #{pedido.id}</h3>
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

            <div className="flex justify-between items-center pt-4 border-t">
              <div className="text-sm text-gray-600">
                <p>Forma de pago: {pedido.forma_pago}</p>
                <p>Dirección: {pedido.direccion_entrega}</p>
                {pedido.notas && <p>Notas: {pedido.notas}</p>}
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Total</p>
                <p className="text-2xl font-bold">${pedido.total.toFixed(2)}</p>
              </div>
            </div>

            {/* Botón de cancelar solo si está PENDIENTE */}
            {pedido.estado === 'PENDIENTE' && (
              <div className="mt-4 pt-4 border-t">
                {pedidoSeleccionado === pedido.id ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => cancelMutation.mutate(pedido.id)}
                      disabled={cancelMutation.isPending}
                      className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:bg-gray-400"
                    >
                      {cancelMutation.isPending ? 'Cancelando...' : 'Confirmar cancelación'}
                    </button>
                    <button
                      onClick={() => setPedidoSeleccionado(null)}
                      className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300"
                    >
                      No, mantener
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setPedidoSeleccionado(pedido.id)}
                    className="text-red-600 hover:underline"
                  >
                    Cancelar pedido
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
