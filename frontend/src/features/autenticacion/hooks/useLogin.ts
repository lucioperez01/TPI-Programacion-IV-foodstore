import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiAuth } from '@/api/auth.api'
import { useAuthStore } from '@/stores/autenticacion.store'
import { useNavigate } from 'react-router-dom'
import type { AxiosError } from 'axios'

export function useLogin() {
  const clienteQuery = useQueryClient()
  const navegar = useNavigate()
  const { establecerUsuario } = useAuthStore()

  return useMutation({
    mutationFn: async (datos: { usuario: string; contrasena: string }) => {
      // Iniciar sesión y obtener usuario directamente del backend
      const usuario = await apiAuth.iniciarSesion(datos)
      return usuario
    },
    onSuccess: async (usuario) => {
      console.log('🔑 Usuario recibido en login:', usuario)
      
      // Establecer usuario en el store (localStorage)
      establecerUsuario(usuario)
      
      // Establecer usuario en el cache de React Query
      // Esto evita que useAuth haga una petición adicional a /auth/me
      await clienteQuery.setQueryData(['perfil'], usuario)
      
      // Redirigir según el rol
      console.log('🎯 Rol del usuario:', usuario.rol)
      if (usuario.rol === 'admin') {
        console.log('➡️ Redirigiendo a /admin')
        navegar('/admin')
      } else {
        console.log('➡️ Redirigiendo a /')
        navegar('/')
      }
    },
    onError: (error: AxiosError<{ detail: string }>) => {
      console.error('❌ Error en login:', error.response?.data?.detail || error.message)
    },
  })
}