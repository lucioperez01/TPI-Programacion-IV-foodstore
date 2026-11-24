import { useQuery } from '@tanstack/react-query'
import { apiAuth } from '@/api/auth.api'
import { useAuthStore } from '@/stores/autenticacion.store'
import { useEffect } from 'react'
import type { Usuario } from '@/types/autenticacion'

export function useAuth() {
  const { usuario, establecerUsuario, cerrarSesion } = useAuthStore()

  // Verificar la cookie al cargar la app
  // Solo hacer petición si NO hay datos en el cache de React Query
  const { data, isLoading, error } = useQuery<Usuario>({
    queryKey: ['perfil'],
    queryFn: apiAuth.obtenerPerfil,
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 minutos
    gcTime: 1000 * 60 * 10, // Mantener en cache 10 minutos
    enabled: !usuario, // Solo si NO hay usuario en el store
  })

  // Si la petición tiene éxito, actualizar el store con los datos del servidor
  useEffect(() => {
    if (data) {
      // Si el usuario cambió o no estaba, actualizar
      if (!usuario || usuario.id !== data.id) {
        establecerUsuario(data)
      }
    }
  }, [data, establecerUsuario, usuario])

  // Si la petición falla con 401, limpiar el store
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
      console.error('Error al cerrar sesión:', err)
    } finally {
      cerrarSesion()
      window.location.href = '/login'
    }
  }

  return {
    // Usar datos del servidor si están disponibles, sino del store
    usuario: data || usuario || null,
    autenticado: !!(data || usuario),
    // Solo mostrar loading si NO hay usuario en el store Y está cargando
    cargando: isLoading && !usuario,
    error,
    cerrarSesion: cerrarSesionHandler,
  }
}