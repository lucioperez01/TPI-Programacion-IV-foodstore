import { useAuthStore } from '@/stores/autenticacion.store'
import { apiAuth } from '@/api/auth.api'

export function useAuth() {
  const { usuario, establecerUsuario, cerrarSesion } = useAuthStore()

  // NO hacer petición automática a /auth/me
  // Confiar en el store de Zustand (persistido en localStorage)
  // Solo se verificará cuando haya un error 401 en alguna petición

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
    cargando: false, // No hay loading porque no verificamos automáticamente
    cerrarSesion: cerrarSesionHandler,
  }
}