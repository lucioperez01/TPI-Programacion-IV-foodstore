import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Usuario } from '@/types/autenticacion'
import { apiAuth } from '@/api/auth.api'

interface EstadoAutenticacion {
  usuario: Usuario | null
  cargando: boolean
  sesionVerificada: boolean // Flag para evitar múltiples llamadas
  establecerUsuario: (usuario: Usuario | null) => void
  cerrarSesion: () => void
  checkSession: () => Promise<void>
}

export const useAuthStore = create<EstadoAutenticacion>()(
  persist(
    (set, get) => ({
      usuario: null,
      cargando: true, // Empieza en true hasta que checkSession termine
      sesionVerificada: false,
      establecerUsuario: (usuario) => set({ usuario, cargando: false, sesionVerificada: true }),
      cerrarSesion: () => set({ usuario: null, cargando: false, sesionVerificada: false }),
      checkSession: async () => {
        // Solo ejecutar si no se ha verificado ya
        if (get().sesionVerificada) return
        
        // Solo verificar si hay usuario en el store (hay cookie activa)
        // Si no hay usuario en localStorage, no hay sesión que verificar
        const usuarioPersistido = get().usuario
        if (!usuarioPersistido) {
          set({ usuario: null, cargando: false, sesionVerificada: true })
          return
        }
        
        try {
          const respuesta = await apiAuth.obtenerPerfil()
          set({ usuario: respuesta, cargando: false, sesionVerificada: true })
        } catch (error) {
          // Si falla /auth/me (401 = no hay sesión), limpiar sesión silenciosamente
          set({ usuario: null, cargando: false, sesionVerificada: true })
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ 
        usuario: state.usuario
        // No persistir sesionVerificada - al recargar se verifica de nuevo
      }),
      onRehydrateStorage: () => {
        return (state) => {
          // Cuando la hidratación del storage se completa,
          // si no hay usuario, marcar como verificada para evitar llamar /auth/me
          if (state && !state.usuario) {
            state.sesionVerificada = true
            state.cargando = false
          }
        }
      },
    }
  )
)
