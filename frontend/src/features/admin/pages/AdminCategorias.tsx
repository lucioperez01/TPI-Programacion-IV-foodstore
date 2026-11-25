import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiCatalogo } from '@/api/catalogo.api'
import { useState } from 'react'
import type { Categoria, DatosCrearCategoria, DatosActualizarCategoria } from '@/types/catalogo'

export function AdminCategorias() {
  const queryClient = useQueryClient()
  const [busqueda, setBusqueda] = useState('')
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [categoriaEditando, setCategoriaEditando] = useState<Categoria | null>(null)

  const { data: categoriasData, isLoading } = useQuery({
    queryKey: ['admin-categorias', busqueda],
    queryFn: apiCatalogo.obtenerCategorias,
  })

  const crearMutation = useMutation({
    mutationFn: (datos: DatosCrearCategoria) => apiCatalogo.crearCategoria(datos),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categorias'] })
      queryClient.invalidateQueries({ queryKey: ['categorias'] })
      setMostrarFormulario(false)
    },
  })

  const actualizarMutation = useMutation({
    mutationFn: ({ id, datos }: { id: number; datos: DatosActualizarCategoria }) =>
      apiCatalogo.actualizarCategoria(id, datos),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categorias'] })
      queryClient.invalidateQueries({ queryKey: ['categorias'] })
      setCategoriaEditando(null)
      setMostrarFormulario(false)
    },
  })

  const eliminarMutation = useMutation({
    mutationFn: (id: number) => apiCatalogo.eliminarCategoria(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categorias'] })
      queryClient.invalidateQueries({ queryKey: ['categorias'] })
    },
  })

  const categorias = categoriasData || []

  const handleEditar = (categoria: Categoria) => {
    setCategoriaEditando(categoria)
    setMostrarFormulario(true)
  }

  const handleEliminar = (id: number) => {
    if (confirm('¿Estás seguro de que deseas eliminar esta categoría?')) {
      eliminarMutation.mutate(id)
    }
  }

  const handleGuardar = (datos: DatosCrearCategoria) => {
    if (categoriaEditando) {
      actualizarMutation.mutate({ id: categoriaEditando.id, datos })
    } else {
      crearMutation.mutate(datos)
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Gestión de Categorías</h1>
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="border rounded-lg p-4 animate-pulse">
              <div className="bg-gray-200 h-6 rounded mb-2 w-1/4"></div>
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
        <h1 className="text-3xl font-bold">Gestión de Categorías</h1>
        <button
          onClick={() => {
            setCategoriaEditando(null)
            setMostrarFormulario(!mostrarFormulario)
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          {mostrarFormulario ? 'Cancelar' : '+ Nueva Categoría'}
        </button>
      </div>

      {mostrarFormulario && (
        <FormularioCategoria
          categoria={categoriaEditando}
          onGuardar={handleGuardar}
          onCancelar={() => {
            setMostrarFormulario(false)
            setCategoriaEditando(null)
          }}
          isLoading={crearMutation.isPending || actualizarMutation.isPending}
        />
      )}

      <div className="mb-6">
        <input
          type="text"
          placeholder="Buscar categorías..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="w-full px-4 py-2 border rounded-lg"
        />
      </div>

      {categorias.length === 0 ? (
        <div className="text-center py-12 text-gray-500">No hay categorías</div>
      ) : (
        <div className="space-y-4">
          {categorias.map((categoria) => (
            <div key={categoria.id} className="border rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-bold text-lg">{categoria.nombre}</h3>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        categoria.activo
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {categoria.activo ? 'Activa' : 'Inactiva'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{categoria.descripcion}</p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleEditar(categoria)}
                    className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleEliminar(categoria.id)}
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

interface FormularioCategoriaProps {
  categoria: Categoria | null
  onGuardar: (datos: DatosCrearCategoria) => void
  onCancelar: () => void
  isLoading: boolean
}

function FormularioCategoria({ categoria, onGuardar, onCancelar, isLoading }: FormularioCategoriaProps) {
  const [datos, setDatos] = useState<DatosCrearCategoria>({
    nombre: categoria?.nombre || '',
    descripcion: categoria?.descripcion || '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onGuardar(datos)
  }

  return (
    <form onSubmit={handleSubmit} className="border rounded-lg p-6 mb-6 bg-gray-50">
      <h2 className="text-xl font-bold mb-4">
        {categoria ? 'Editar Categoría' : 'Nueva Categoría'}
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
            minLength={2}
            maxLength={100}
            className="w-full px-4 py-2 border rounded-lg"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Descripción
          </label>
          <input
            type="text"
            value={datos.descripcion}
            onChange={(e) => setDatos({ ...datos, descripcion: e.target.value })}
            maxLength={500}
            className="w-full px-4 py-2 border rounded-lg"
          />
        </div>
      </div>

      <div className="flex gap-2 mt-6">
        <button
          type="submit"
          disabled={isLoading}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? 'Guardando...' : categoria ? 'Actualizar' : 'Crear'}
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
