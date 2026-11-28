import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiProductos } from '@/api/productos.api'
import { apiCatalogo } from '@/api/catalogo.api'
import { useState, useMemo } from 'react'
import type { Producto, Categoria, DatosCrearProducto, DatosActualizarProducto } from '@/types/catalogo'
import {
  useReactTable,
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  type SortingState,
} from '@tanstack/react-table'

export function AdminProductos() {
  const queryClient = useQueryClient()
  const [busqueda, setBusqueda] = useState('')
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [productoEditando, setProductoEditando] = useState<Producto | null>(null)
  const [sorting, setSorting] = useState<SortingState>([])

  const { data: productosData, isLoading } = useQuery({
    queryKey: ['admin-productos', busqueda],
    queryFn: () =>
      apiProductos.obtenerProductos({
        search: busqueda || undefined,
        limit: 100,
      }),
  })

  const { data: categorias } = useQuery({
    queryKey: ['categorias'],
    queryFn: apiCatalogo.obtenerCategorias,
  })

  const crearMutation = useMutation({
    mutationFn: (datos: DatosCrearProducto) => apiProductos.crearProducto(datos),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-productos'] })
      setMostrarFormulario(false)
    },
  })

  const actualizarMutation = useMutation({
    mutationFn: ({ id, datos }: { id: number; datos: DatosActualizarProducto }) =>
      apiProductos.actualizarProducto(id, datos),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-productos'] })
      setProductoEditando(null)
      setMostrarFormulario(false)
    },
  })

  const eliminarMutation = useMutation({
    mutationFn: (id: number) => apiProductos.eliminarProducto(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-productos'] })
    },
  })

  const productos = productosData?.items || []
  const categoriasLista = categorias || []

  const getCategoriaNombre = (categoriaId: number): string => {
    const cat = categoriasLista.find((c: Categoria) => c.id === categoriaId)
    return cat?.nombre ?? `ID ${categoriaId}`
  }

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

  const columnHelper = createColumnHelper<Producto>()

  const columns = useMemo(
    () => [
      columnHelper.accessor('nombre', {
        header: 'Nombre',
        cell: (info) => (
          <span className="font-medium text-gray-900">{info.getValue()}</span>
        ),
      }),
      columnHelper.accessor('categoria_id', {
        header: 'Categoría',
        cell: (info) => (
          <span className="text-gray-600">{getCategoriaNombre(info.getValue())}</span>
        ),
      }),
      columnHelper.accessor('precio_base', {
        header: 'Precio',
        cell: (info) => (
          <span className="font-medium text-gray-900">${info.getValue().toFixed(2)}</span>
        ),
      }),
      columnHelper.accessor('stock', {
        header: 'Stock',
        cell: (info) => {
          const stock = info.getValue()
          return (
            <span
              className={`font-medium ${
                stock <= 0 ? 'text-red-600' : stock <= 5 ? 'text-yellow-600' : 'text-green-600'
              }`}
            >
              {stock}
            </span>
          )
        },
      }),
      columnHelper.accessor('disponible', {
        header: 'Disponibilidad',
        cell: (info) => {
          const disponible = info.getValue()
          return (
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium ${
                disponible ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
              }`}
            >
              {disponible ? 'Disponible' : 'No disponible'}
            </span>
          )
        },
      }),
      columnHelper.accessor('activo', {
        header: 'Estado',
        cell: (info) => {
          const activo = info.getValue()
          return (
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium ${
                activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}
            >
              {activo ? 'Activo' : 'Inactivo'}
            </span>
          )
        },
      }),
      columnHelper.display({
        id: 'acciones',
        header: 'Acciones',
        cell: (info) => {
          const producto = info.row.original
          return (
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => handleEditar(producto)}
                className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 text-sm"
              >
                Editar
              </button>
              <button
                onClick={() => handleEliminar(producto.id)}
                disabled={eliminarMutation.isPending}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 text-sm"
              >
                Eliminar
              </button>
            </div>
          )
        },
      }),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [eliminarMutation.isPending, categoriasLista]
  )

  const table = useReactTable({
    data: productos,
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
      const nombre = String(row.getValue('nombre') ?? '').toLowerCase()
      return nombre.includes(search)
    },
  })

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

      {mostrarFormulario && (
        <FormularioProducto
          producto={productoEditando}
          categorias={categoriasLista}
          onGuardar={handleGuardar}
          onCancelar={() => {
            setMostrarFormulario(false)
            setProductoEditando(null)
          }}
          isLoading={crearMutation.isPending || actualizarMutation.isPending}
        />
      )}

      <div className="mb-6">
        <input
          type="text"
          placeholder="Buscar productos..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="w-full px-4 py-2 border rounded-lg"
        />
      </div>

      {productos.length === 0 ? (
        <div className="text-center py-12 text-gray-500">No hay productos</div>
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

interface FormularioProductoProps {
  producto: Producto | null
  categorias: Categoria[]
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
          <label className="block text-sm font-medium text-gray-700 mb-2">Nombre *</label>
          <input
            type="text"
            value={datos.nombre}
            onChange={(e) => setDatos({ ...datos, nombre: e.target.value })}
            required
            className="w-full px-4 py-2 border rounded-lg"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Categoría *</label>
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
          <label className="block text-sm font-medium text-gray-700 mb-2">Descripción</label>
          <textarea
            value={datos.descripcion}
            onChange={(e) => setDatos({ ...datos, descripcion: e.target.value })}
            rows={3}
            className="w-full px-4 py-2 border rounded-lg"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Precio Base *</label>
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
          <label className="block text-sm font-medium text-gray-700 mb-2">Stock *</label>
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
          <label className="block text-sm font-medium text-gray-700 mb-2">URL de Imagen</label>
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
