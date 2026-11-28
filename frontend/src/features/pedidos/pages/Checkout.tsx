import { useForm } from '@tanstack/react-form'
import { useCarritoStore } from '@/stores/carrito.store'
import { useMutation } from '@tanstack/react-query'
import { apiPedidos } from '@/api/pedidos.api'
import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import type { AxiosError } from 'axios'

export function Checkout() {
  const { items, obtenerTotal, vaciarCarrito } = useCarritoStore()
  const navegar = useNavigate()
  const [error, setError] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: apiPedidos.crearPedido,
    onSuccess: () => {
      vaciarCarrito()
      navegar('/mis-pedidos')
    },
    onError: (err: AxiosError<{ detail: string }>) => {
      setError(err.response?.data?.detail || 'Error al crear el pedido')
    },
  })

  const form = useForm({
    defaultValues: {
      direccion_entrega: '',
      forma_pago: 'EFECTIVO' as 'EFECTIVO' | 'TRANSFERENCIA',
      notas: '',
    },
    onSubmit: async ({ value }) => {
      if (items.length === 0) {
        setError('El carrito está vacío')
        return
      }

      const datosPedido = {
        direccion_entrega: value.direccion_entrega,
        forma_pago: value.forma_pago,
        notas: value.notas || undefined,
        items: items.map((item) => ({
          producto_id: item.producto.id,
          cantidad: item.cantidad,
        })),
      }

      console.log('📦 Enviando pedido:', datosPedido)

      try {
        setError(null)
        await mutation.mutateAsync(datosPedido)
      } catch (err: unknown) {
        const error = err as AxiosError<{ detail: string }>
        console.error('❌ Error en checkout:', error)
        console.error('❌ Detalles del error:', error.response?.data)
        console.error('❌ Status:', error.response?.status)
      }
    },
  })

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-3xl font-bold mb-4">Tu carrito está vacío</h1>
        <p className="text-gray-600 mb-8">Agrega productos antes de continuar</p>
        <a
          href="/"
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
        >
          Ir al catálogo
        </a>
      </div>
    )
  }

  const total = obtenerTotal()

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Finalizar compra</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Formulario */}
        <div className="lg:col-span-2">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              form.handleSubmit()
            }}
            className="space-y-6"
          >
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            {/* Dirección de entrega */}
            <form.Field
              name="direccion_entrega"
              validators={{
                onChange: ({ value }) => {
                  if (!value) return 'La dirección es requerida'
                  if (value.length < 5) return 'Mínimo 5 caracteres'
                  if (value.length > 200) return 'Máximo 200 caracteres'
                  return undefined
                },
              }}
            >
              {(field) => (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Dirección de entrega *
                  </label>
                  <textarea
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    rows={3}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Calle, número, piso, departamento..."
                  />
                  {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                    <p className="mt-1 text-sm text-red-600">
                      {field.state.meta.errors.join(', ')}
                    </p>
                  )}
                </div>
              )}
            </form.Field>

            {/* Forma de pago */}
            <form.Field name="forma_pago">
              {(field) => (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Forma de pago *
                  </label>
                  <select
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value as 'EFECTIVO' | 'TRANSFERENCIA')}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="EFECTIVO">Efectivo</option>
                    <option value="TRANSFERENCIA">Transferencia bancaria</option>
                  </select>
                </div>
              )}
            </form.Field>

            {/* Notas */}
            <form.Field name="notas">
              {(field) => (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notas (opcional)
                  </label>
                  <textarea
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    rows={3}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Instrucciones especiales, alergias, etc."
                  />
                </div>
              )}
            </form.Field>

            <button
              type="submit"
              disabled={mutation.isPending}
              className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition font-bold"
            >
              {mutation.isPending ? 'Procesando...' : 'Confirmar pedido'}
            </button>
          </form>
        </div>

        {/* Resumen */}
        <div className="lg:col-span-1">
          <div className="border rounded-lg p-6 sticky top-8">
            <h2 className="text-xl font-bold mb-4">Resumen del pedido</h2>
            <div className="space-y-2 mb-4">
              {items.map((item) => (
                <div key={item.producto.id} className="flex justify-between text-sm">
                  <span>
                    {item.cantidad}x {item.producto.nombre}
                  </span>
                  <span>${(item.producto.precio_base * item.cantidad).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between font-bold text-lg pt-2 border-t">
              <span>Total:</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
