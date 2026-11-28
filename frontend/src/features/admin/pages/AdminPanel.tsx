import { useQuery } from '@tanstack/react-query'
import { apiPedidos } from '@/api/pedidos.api'

export function AdminPanel() {
  // Obtener resumen de pedidos
  const { data: resumen, isLoading } = useQuery({
    queryKey: ['admin-resumen'],
    queryFn: apiPedidos.obtenerResumen,
  })

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Panel de Administración</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="border rounded-lg p-6 animate-pulse">
              <div className="bg-gray-200 h-4 rounded mb-2"></div>
              <div className="bg-gray-200 h-8 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  const tarjetas = [
    {
      titulo: 'Pedidos Hoy',
      valor: resumen?.pedidos_hoy || 0,
      color: 'bg-blue-500',
      link: '/admin/pedidos',
    },
    {
      titulo: 'Pedidos Pendientes',
      valor: resumen?.pendientes || 0,
      color: 'bg-yellow-500',
      link: '/admin/pedidos?estado=PENDIENTE',
    },
    {
      titulo: 'En Preparación',
      valor: resumen?.en_preparacion || 0,
      color: 'bg-orange-500',
      link: '/admin/pedidos?estado=EN_PREPARACION',
    },
    {
      titulo: 'Entregados',
      valor: resumen?.entregados || 0,
      color: 'bg-green-500',
      link: '/admin/pedidos?estado=ENTREGADO',
    },
  ]

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Panel de Administración</h1>

      {/* Tarjetas de resumen */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {tarjetas.map((tarjeta, index) => (
          <a
            key={index}
            href={tarjeta.link}
            className="border rounded-lg p-6 hover:shadow-lg transition"
          >
            <p className="text-sm text-gray-600 mb-2">{tarjeta.titulo}</p>
            <p className={`text-4xl font-bold ${tarjeta.color} bg-clip-text text-transparent`}>
              {tarjeta.valor}
            </p>
          </a>
        ))}
      </div>

      {/* Ventas totales */}
      <div className="border rounded-lg p-6 mb-8">
        <h2 className="text-xl font-bold mb-4">Ingresos de Pedidos Entregados</h2>
        <p className="text-3xl font-bold text-green-600">
          ${(resumen?.ingresos_entregados || 0).toFixed(2)}
        </p>
        <p className="text-sm text-gray-600 mt-2">De pedidos entregados</p>
      </div>

      {/* Accesos rápidos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <a
          href="/admin/categorias"
          className="border rounded-lg p-6 hover:shadow-lg transition"
        >
          <h3 className="font-bold text-lg mb-2">Gestionar Categorías</h3>
          <p className="text-sm text-gray-600">
            Agregar, editar y eliminar categorías
          </p>
        </a>

        <a
          href="/admin/productos"
          className="border rounded-lg p-6 hover:shadow-lg transition"
        >
          <h3 className="font-bold text-lg mb-2">Gestionar Productos</h3>
          <p className="text-sm text-gray-600">
            Agregar, editar y eliminar productos del catálogo
          </p>
        </a>

        <a
          href="/admin/pedidos"
          className="border rounded-lg p-6 hover:shadow-lg transition"
        >
          <h3 className="font-bold text-lg mb-2">Gestionar Pedidos</h3>
          <p className="text-sm text-gray-600">
            Ver todos los pedidos y cambiar su estado
          </p>
        </a>

        <a
          href="/admin/usuarios"
          className="border rounded-lg p-6 hover:shadow-lg transition"
        >
          <h3 className="font-bold text-lg mb-2">Gestionar Usuarios</h3>
          <p className="text-sm text-gray-600">
            Ver y administrar usuarios registrados
          </p>
        </a>
      </div>
    </div>
  )
}
