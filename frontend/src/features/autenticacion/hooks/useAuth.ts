import { useQuery } from '@tanstack/react-query'
import { apiAuth } from '@/api/auth.api'
import { useAuthStore } from '@/stores/autenticacion.store'
import { useEffect, useRef } from 'react'
import type { Usuario } from '@/types/autenticacion'

export function useAuth() {
  const { usuario, establecerUsuario, cerrarSesion } = useAuthStore()
  const sesionVerificada = useRef(false)

  // Solo verificar el perfil al inicio si NO hay usuario en el store
  // Esto evita el bucle infinito y peticiones duplicadas
  const { data, isLoading, error, refetch } = useQuery<Usuario>({
    queryKey: ['perfil'],
    queryFn: apiAuth.obtenerPerfil,
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 minutos
    enabled: !usuario && !sesionVerificada.current, // Solo si no hay usuario Y no se ha verificado
  })

  // Si hay usuario en el store, marcar como verificada inmediatamente
  useEffect(() => {
    if (usuario) {
      sesionVerificada.current = true
    }
  }, [usuario])

  // Marcar como verificada después del primer intento
  useEffect(() => {
    if (!isLoading && !sesionVerificada.current) {
      sesionVerificada.current = true
    }
  }, [isLoading])

  // Sincronizar datos del servidor con el store
  useEffect(() => {
    if (data && (!usuario || usuario.id !== data.id)) {
      establecerUsuario(data)
    }
  }, [data, establecerUsuario, usuario])

  // Si hay error 401, limpiar el store (solo una vez)
  useEffect(() => {
    if (error && !usuario) {
      const axiosError = error as any
      if (axiosError?.response?.status === 401) {
        console.warn('🔒 Sesión expirada o inválida, cerrando sesión')
        cerrarSesion()
        sesionVerificada.current = true
      }
    }
  }, [error, cerrarSesion, usuario])

  const cerrarSesionHandler = async () => {
    try {
      await apiAuth.cerrarSesion()
    } catch (err) {
      // Ignorar errores al cerrar sesión
      console.error('Error al cerrar sesión:', err)
    } finally {
      cerrarSesion()
      sesionVerificada.current = false
      window.location.href = '/login'
    }
  }

  return {
    usuario: data || usuario || null,
    autenticado: !!(data || usuario),
    cargando: isLoading && !usuario,
    error,
    cerrarSesion: cerrarSesionHandler,
    refetch,
  }
}