import { useCarritoStore } from '@/stores/carrito.store'
import { useAuth } from '@/features/autenticacion/hooks/useAuth'
import { Link } from 'react-router-dom'

export function Carrito() {
  const { usuario } = useAuth()
  const { items, actualizarCantidad, removerItem, vaciarCarrito, obtenerTotal } = useCarritoStore()

  if (!usuario) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-3xl font-bold mb-4">Tu carrito está vacío</h1>
        <p className="text-gray-600 mb-8">Inicia sesión para ver tu carrito</p>
        <Link
          to="/login"
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
        >
          Iniciar sesión
        </Link>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-3xl font-bold mb-4">Tu carrito está vacío</h1>
        <p className="text-gray-600 mb-8">Agrega productos desde el catálogo</p>
        <Link
          to="/"
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
        >
          Ir al catálogo
        </Link>
      </div>
    )
  }

  const total = obtenerTotal()

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Tu Carrito</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Lista de productos */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div
              key={item.producto.id}
              className="border rounded-lg p-4 flex gap-4"
            >
              <img
                src={item.producto.imagen_url || 'https://via.placeholder.com/100x100'}
                alt={item.producto.nombre}
                className="w-24 h-24 object-cover rounded"
              />
              <div className="flex-1">
                <h3 className="font-bold text-lg">{item.producto.nombre}</h3>
                <p className="text-gray-600 text-sm mb-2">
                  {item.producto.descripcion}
                </p>
                <p className="text-blue-600 font-bold">
                  ${item.producto.precio_base.toFixed(2)}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      actualizarCantidad(item.producto.id, item.cantidad - 1)
                    }
                    disabled={item.cantidad <= 1}
                    className="w-8 h-8 border rounded disabled:opacity-50"
                  >
                    -
                  </button>
                  <span className="w-8 text-center">{item.cantidad}</span>
                  <button
                    onClick={() =>
                      actualizarCantidad(item.producto.id, item.cantidad + 1)
                    }
                    disabled={item.cantidad >= item.producto.stock}
                    className="w-8 h-8 border rounded disabled:opacity-50"
                  >
                    +
                  </button>
                </div>
                <p className="font-bold">
                  ${(item.producto.precio_base * item.cantidad).toFixed(2)}
                </p>
                <button
                  onClick={() => removerItem(item.producto.id)}
                  className="text-red-600 text-sm hover:underline"
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Resumen */}
        <div className="lg:col-span-1">
          <div className="border rounded-lg p-6 sticky top-8">
            <h2 className="text-xl font-bold mb-4">Resumen del pedido</h2>
            <div className="space-y-2 mb-4">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg pt-2 border-t">
                <span>Total:</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
            <Link
              to="/checkout"
              className="block w-full bg-green-600 text-white text-center py-3 rounded-lg hover:bg-green-700 transition font-bold"
            >
              Proceder al pago
            </Link>
            <button
              onClick={vaciarCarrito}
              className="block w-full mt-2 text-red-600 text-sm hover:underline"
            >
              Vaciar carrito
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
