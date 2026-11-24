import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiProductos } from '@/api/productos.api'
import { apiCatalogo } from '@/api/catalogo.api'
import { useState } from 'react'
import type { Producto, DatosCrearProducto } from '@/types/catalogo'

export function AdminProductos() {
  const queryClient = useQueryClient()
  const [busqueda, setBusqueda] = useState('')
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [productoEditando, setProductoEditando] = useState<Producto | null>(null)

  // Obtener productos
  const { data: productosData, isLoading } = useQuery({
    queryKey: ['admin-productos', busqueda],
    queryFn: () => apiProductos.obtenerProductos({
      nombre: busqueda || undefined,
      limit: 100,
    }),
  })

  // Obtener categorías para el formulario
  const { data: categorias } = useQuery({
    queryKey: ['categorias'],
    queryFn: apiCatalogo.obtenerCategorias,
  })

  // Mutación para crear producto
  const crearMutation = useMutation({
    mutationFn: (datos: DatosCrearProducto) => apiProductos.crearProducto(datos),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-productos'] })
      setMostrarFormulario(false)
    },
  })

  // Mutación para actualizar producto
  const actualizarMutation = useMutation({
    mutationFn: ({ id, datos }: { id: number; datos: any }) =>
      apiProductos.actualizarProducto(id, datos),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-productos'] })
      setProductoEditando(null)
      setMostrarFormulario(false)
    },
  })

  // Mutación para eliminar producto
  const eliminarMutation = useMutation({
    mutationFn: (id: number) => apiProductos.eliminarProducto(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-productos'] })
    },
  })

  const productos = productosData?.items || []

  const handleEditar = (producto: Producto) => {
    setProductoEditando(producto)
    setMostrarFormulario(true)
  }

  const handleEliminar = (id: number) => {
    if (confirm('¿Estás seguro de que deseas eliminar este producto?')) {
      eliminarMutation.mutate(id)
    }
  }

  const handleGuardar = (datos: DatosCrearProducto) => {
    if (productoEditando) {
      actualizarMutation.mutate({ id: productoEditando.id, datos })
    } else {
      crearMutation.mutate(datos)
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Gestión de Productos</h1>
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
        <h1 className="text-3xl font-bold">Gestión de Productos</h1>
        <button
          onClick={() => {
            setProductoEditando(null)
            setMostrarFormulario(!mostrarFormulario)
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          {mostrarFormulario ? 'Cancelar' : '+ Nuevo Producto'}
        </button>
      </div>

      {/* Formulario */}
      {mostrarFormulario && (
        <FormularioProducto
          producto={productoEditando}
          categorias={categorias || []}
          onGuardar={handleGuardar}
          onCancelar={() => {
            setMostrarFormulario(false)
            setProductoEditando(null)
          }}
          isLoading={crearMutation.isPending || actualizarMutation.isPending}
        />
      )}

      {/* Búsqueda */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Buscar productos..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="w-full px-4 py-2 border rounded-lg"
        />
      </div>

      {/* Lista de productos */}
      {productos.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          No hay productos
        </div>
      ) : (
        <div className="space-y-4">
          {productos.map((producto) => (
            <div key={producto.id} className="border rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-bold text-lg">{producto.nombre}</h3>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        producto.activo
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {producto.activo ? 'Activo' : 'Inactivo'}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        producto.disponible
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {producto.disponible ? 'Disponible' : 'No disponible'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">
                    Precio: ${producto.precio_base.toFixed(2)}
                  </p>
                  <p className="text-sm text-gray-600 mb-1">
                    Stock: {producto.stock}
                  </p>
                  <p className="text-sm text-gray-600">
                    Categoría ID: {producto.categoria_id}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleEditar(producto)}
                    className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleEliminar(producto.id)}
                    disabled={eliminarMutation.isPending}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

interface FormularioProductoProps {
  producto: Producto | null
  categorias: any[]
  onGuardar: (datos: DatosCrearProducto) => void
  onCancelar: () => void
  isLoading: boolean
}

function FormularioProducto({ producto, categorias, onGuardar, onCancelar, isLoading }: FormularioProductoProps) {
  const [datos, setDatos] = useState<DatosCrearProducto>({
    categoria_id: producto?.categoria_id || 1,
    nombre: producto?.nombre || '',
    descripcion: producto?.descripcion || '',
    precio_base: producto?.precio_base || 0,
    imagen_url: producto?.imagen_url || '',
    stock: producto?.stock || 0,
    disponible: producto?.disponible ?? true,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onGuardar(datos)
  }

  return (
    <form onSubmit={handleSubmit} className="border rounded-lg p-6 mb-6 bg-gray-50">
      <h2 className="text-xl font-bold mb-4">
        {producto ? 'Editar Producto' : 'Nuevo Producto'}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nombre *
          </label>
          <input
            type="text"
            value={datos.nombre}
            onChange={(e) => setDatos({ ...datos, nombre: e.target.value })}
            required
            className="w-full px-4 py-2 border rounded-lg"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Categoría *
          </label>
          <select
            value={datos.categoria_id}
            onChange={(e) => setDatos({ ...datos, categoria_id: Number(e.target.value) })}
            required
            className="w-full px-4 py-2 border rounded-lg"
          >
            {categorias.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Descripción
          </label>
          <textarea
            value={datos.descripcion}
            onChange={(e) => setDatos({ ...datos, descripcion: e.target.value })}
            rows={3}
            className="w-full px-4 py-2 border rounded-lg"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Precio Base *
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={datos.precio_base}
            onChange={(e) => setDatos({ ...datos, precio_base: Number(e.target.value) })}
            required
            className="w-full px-4 py-2 border rounded-lg"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Stock *
          </label>
          <input
            type="number"
            min="0"
            value={datos.stock}
            onChange={(e) => setDatos({ ...datos, stock: Number(e.target.value) })}
            required
            className="w-full px-4 py-2 border rounded-lg"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            URL de Imagen
          </label>
          <input
            type="url"
            value={datos.imagen_url}
            onChange={(e) => setDatos({ ...datos, imagen_url: e.target.value })}
            placeholder="https://ejemplo.com/imagen.jpg"
            className="w-full px-4 py-2 border rounded-lg"
          />
        </div>

        <div className="md:col-span-2">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={datos.disponible}
              onChange={(e) => setDatos({ ...datos, disponible: e.target.checked })}
              className="w-4 h-4"
            />
            <span className="text-sm font-medium text-gray-700">Disponible para venta</span>
          </label>
        </div>
      </div>

      <div className="flex gap-2 mt-6">
        <button
          type="submit"
          disabled={isLoading}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? 'Guardando...' : producto ? 'Actualizar' : 'Crear'}
        </button>
        <button
          type="button"
          onClick={onCancelar}
          className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400"
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}
