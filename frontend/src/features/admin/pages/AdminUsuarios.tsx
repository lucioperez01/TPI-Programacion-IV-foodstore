import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiUsuarios } from '@/api/usuarios.api'
import { useState } from 'react'

export function AdminUsuarios() {
  const queryClient = useQueryClient()
  const [busqueda, setBusqueda] = useState('')

  // Obtener todos los usuarios
  const { data: usuariosData, isLoading } = useQuery({
    queryKey: ['admin-usuarios'],
    queryFn: () => apiUsuarios.obtenerTodosLosUsuarios({ limit: 100 }),
  })

  // Mutación para activar usuario
  const activarMutation = useMutation({
    mutationFn: (usuarioId: number) => apiUsuarios.activarUsuario(usuarioId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-usuarios'] })
    },
  })

  // Mutación para desactivar usuario
  const desactivarMutation = useMutation({
    mutationFn: (usuarioId: number) => apiUsuarios.desactivarUsuario(usuarioId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-usuarios'] })
    },
  })

  const usuarios = usuariosData?.items || []

  // Filtrar usuarios por búsqueda
  const usuariosFiltrados = usuarios.filter((usuario) =>
    usuario.username.toLowerCase().includes(busqueda.toLowerCase()) ||
    usuario.email.toLowerCase().includes(busqueda.toLowerCase())
  )

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Gestión de Usuarios</h1>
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
        <h1 className="text-3xl font-bold">Gestión de Usuarios</h1>
        <a
          href="/admin"
          className="text-blue-600 hover:underline"
        >
          ← Volver al panel
        </a>
      </div>

      {/* Búsqueda */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Buscar por nombre o email..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="w-full px-4 py-2 border rounded-lg"
        />
      </div>

      {/* Lista de usuarios */}
      {usuariosFiltrados.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          No hay usuarios
        </div>
      ) : (
        <div className="space-y-4">
          {usuariosFiltrados.map((usuario) => (
            <div key={usuario.id} className="border rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-bold text-lg">{usuario.username}</h3>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        usuario.role === 'admin'
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {usuario.role === 'admin' ? 'Administrador' : 'Cliente'}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        !usuario.disabled
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {!usuario.disabled ? 'Activo' : 'Inactivo'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">
                    Email: {usuario.email}
                  </p>
                  <p className="text-sm text-gray-600">
                    Registrado: {new Date(usuario.created_at).toLocaleDateString('es-AR')}
                  </p>
                </div>

                <div>
                  {!usuario.disabled ? (
                    <button
                      onClick={() => desactivarMutation.mutate(usuario.id)}
                      disabled={desactivarMutation.isPending}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                    >
                      {desactivarMutation.isPending ? 'Procesando...' : 'Desactivar'}
                    </button>
                  ) : (
                    <button
                      onClick={() => activarMutation.mutate(usuario.id)}
                      disabled={activarMutation.isPending}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                    >
                      {activarMutation.isPending ? 'Procesando...' : 'Activar'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
