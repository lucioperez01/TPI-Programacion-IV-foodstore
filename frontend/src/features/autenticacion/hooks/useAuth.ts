import { useQuery } from '@tanstack/react-query'
import { apiAuth } from '@/api/auth.api'
import { useAuthStore } from '@/stores/autenticacion.store'
import { useEffect } from 'react'
import type { Usuario } from '@/types/autenticacion'

export function useAuth() {
  const { usuario, establecerUsuario, cerrarSesion } = useAuthStore()

  // Intentar obtener perfil del usuario solo si hay usuario en el store
  const { data, isLoading, error, refetch } = useQuery<Usuario>({
    queryKey: ['perfil'],
    queryFn: apiAuth.obtenerPerfil,
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 minutos
    enabled: !!usuario, // Solo ejecutar si hay usuario en el store
  })

  // Sincronizar datos del servidor con el store
  useEffect(() => {
    if (data && (!usuario || usuario.id !== data.id)) {
      establecerUsuario(data)
    }
  }, [data, establecerUsuario, usuario])

  // Si hay error 401, limpiar el store (solo en este caso)
  useEffect(() => {
    if (error) {
      const axiosError = error as any
      if (axiosError?.response?.status === 401) {
        console.warn('🔒 Sesión expirada o inválida, cerrando sesión')
        cerrarSesion()
      }
    }
  }, [error, cerrarSesion])

  const cerrarSesionHandler = async () => {
    try {
      await apiAuth.cerrarSesion()
    } catch (err) {
      // Ignorar errores al cerrar sesión
      console.error('Error al cerrar sesión:', err)
    } finally {
      cerrarSesion()
      window.location.href = '/login'
    }
  }

  return {
    usuario: data || usuario || null,
    autenticado: !!(data || usuario),
    cargando: isLoading && !!usuario,
    error,
    cerrarSesion: cerrarSesionHandler,
    refetch,
  }
}