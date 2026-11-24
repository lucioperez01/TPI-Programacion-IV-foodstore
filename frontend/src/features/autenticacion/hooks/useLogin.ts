import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiAuth } from '@/api/auth.api'
import { useAuthStore } from '@/stores/autenticacion.store'
import { useNavigate } from 'react-router-dom'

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
      
      // Establecer usuario en el store
      establecerUsuario(usuario)
      
      // Establecer usuario directamente en el cache de React Query
      // (evita que haga petición /me que podría fallar)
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
    onError: (error: any) => {
      console.error('❌ Error en login:', error)
    },
  })
}