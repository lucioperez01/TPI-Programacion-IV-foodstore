import { useAuthStore } from '@/stores/autenticacion.store'
import { apiAuth } from '@/api/auth.api'

export function useAuth() {
  const { usuario, cargando, cerrarSesion } = useAuthStore()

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
    usuario: usuario || null,
    autenticado: !!usuario,
    cargando,
    cerrarSesion: cerrarSesionHandler,
  }
}
