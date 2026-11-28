import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { apiCatalogo } from '@/api/catalogo.api'
import { Producto } from '@/types/catalogo'
import { useCarritoStore } from '@/stores/carrito.store'
import { useAuth } from '@/features/autenticacion/hooks/useAuth'

export function Catalogo() {
  const [busqueda, setBusqueda] = useState('')
  const [categoriaId, setCategoriaId] = useState<number | undefined>(undefined)
  const [pagina, setPagina] = useState(0)
  const limite = 12

  const { usuario } = useAuth()
  const { agregarItem } = useCarritoStore()

  // Obtener productos con filtros
  const { data: productosData, isLoading } = useQuery({
    queryKey: ['productos', busqueda, categoriaId, pagina],
    queryFn: () => apiCatalogo.obtenerProductos({
      search: busqueda || undefined,
      categoria_id: categoriaId,
      skip: pagina * limite,
      limit: limite,
    }),
  })

  // Obtener categorías para el filtro
  const { data: categorias } = useQuery({
    queryKey: ['categorias'],
    queryFn: apiCatalogo.obtenerCategorias,
  })

  const productos = productosData?.items || []
  const total = productosData?.total || 0
  const totalPaginas = Math.ceil(total / limite)

  const manejarAgregar = (producto: Producto) => {
    if (producto.stock <= 0) {
      alert('Producto sin stock')
      return
    }
    agregarItem(producto)
    alert(`${producto.nombre} agregado al carrito`)
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Catálogo de Productos</h1>

      {/* Filtros */}
      <div className="mb-8 flex gap-4">
        <input
          type="text"
          placeholder="Buscar productos..."
          value={busqueda}
          onChange={(e) => {
            setBusqueda(e.target.value)
            setPagina(0)
          }}
          className="flex-1 px-4 py-2 border rounded-lg"
        />
        <select
          value={categoriaId || ''}
          onChange={(e) => {
            setCategoriaId(e.target.value ? Number(e.target.value) : undefined)
            setPagina(0)
          }}
          className="px-4 py-2 border rounded-lg"
        >
          <option value="">Todas las categorías</option>
          {categorias?.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.nombre}
            </option>
          ))}
        </select>
      </div>

      {/* Grid de productos */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="border rounded-lg p-4 animate-pulse">
              <div className="bg-gray-200 h-48 rounded mb-4"></div>
              <div className="bg-gray-200 h-6 rounded mb-2"></div>
              <div className="bg-gray-200 h-4 rounded mb-2"></div>
              <div className="bg-gray-200 h-4 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : productos.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          No se encontraron productos
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {productos.map((producto) => (
              <div
                key={producto.id}
                className="border rounded-lg overflow-hidden hover:shadow-lg transition"
              >
                <img
                  src={producto.imagen_url || 'https://via.placeholder.com/300x200'}
                  alt={producto.nombre}
                  className="w-full h-48 object-cover"
                />
                <div className="p-4">
                  <h3 className="font-bold text-lg mb-2">{producto.nombre}</h3>
                  <p className="text-gray-600 text-sm mb-2 line-clamp-2">
                    {producto.descripcion}
                  </p>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-2xl font-bold text-blue-600">
                      ${producto.precio_base.toFixed(2)}
                    </span>
                    <span className="text-sm text-gray-500">
                      Stock: {producto.stock}
                    </span>
                  </div>
                  <button
                    onClick={() => manejarAgregar(producto)}
                    disabled={producto.stock <= 0}
                    className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
                  >
                    {producto.stock > 0 ? 'Agregar al carrito' : 'Sin stock'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Paginación */}
          {totalPaginas > 1 && (
            <div className="mt-8 flex justify-center gap-2">
              <button
                onClick={() => setPagina(Math.max(0, pagina - 1))}
                disabled={pagina === 0}
                className="px-4 py-2 border rounded-lg disabled:opacity-50"
              >
                Anterior
              </button>
              <span className="px-4 py-2">
                Página {pagina + 1} de {totalPaginas}
              </span>
              <button
                onClick={() => setPagina(Math.min(totalPaginas - 1, pagina + 1))}
                disabled={pagina >= totalPaginas - 1}
                className="px-4 py-2 border rounded-lg disabled:opacity-50"
              >
                Siguiente
              </button>
            </div>
          )}
        </>
      )}

      {/* Botón para ir al carrito */}
      {usuario && (
        <div className="fixed bottom-8 right-8">
          <a
            href="/carrito"
            className="bg-green-600 text-white px-6 py-3 rounded-full shadow-lg hover:bg-green-700 transition"
          >
            Ver carrito
          </a>
        </div>
      )}
    </div>
  )
}
