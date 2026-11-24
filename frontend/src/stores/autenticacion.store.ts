import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Usuario } from '@/types/autenticacion'

interface EstadoAutenticacion {
  usuario: Usuario | null
  establecerUsuario: (usuario: Usuario | null) => void
  cerrarSesion: () => void
}

export const useAuthStore = create<EstadoAutenticacion>()(
  persist(
    (set) => ({
      usuario: null,
      establecerUsuario: (usuario) => set({ usuario }),
      cerrarSesion: () => set({ usuario: null }),
    }),
    {
      name: 'auth-storage', // clave en localStorage
    }
  )
)