import clienteApi from './cliente'
import type { Usuario, DatosRegistro, DatosLogin, UsuarioBackend } from '@/types/autenticacion'

// Función helper para mapear usuario del backend al frontend
function mapearUsuario(backend: UsuarioBackend): Usuario {
  return {
    id: backend.id,
    usuario: backend.username,
    email: backend.email,
    nombreCompleto: backend.full_name,
    rol: backend.role,
    desactivado: backend.disabled,
  }
}

export const apiAuth = {
  registrar: async (datos: DatosRegistro): Promise<Usuario> => {
    // Mapear campos de español a inglés para el backend
    const respuesta = await clienteApi.post<UsuarioBackend>('/auth/register', {
      username: datos.usuario,
      email: datos.email,
      password: datos.contrasena,
      full_name: datos.nombreCompleto,
    })
    return mapearUsuario(respuesta.data)
  },

  iniciarSesion: async (datos: DatosLogin): Promise<Usuario> => {
    // FormData para OAuth2 (backend espera username y password)
    const formData = new FormData()
    formData.append('username', datos.usuario)
    formData.append('password', datos.contrasena)
    
    await clienteApi.post<{ mensaje: string }>('/auth/token', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    
    // El login solo autentica; obtener el usuario desde /auth/me
    return apiAuth.obtenerPerfil()
  },

  cerrarSesion: async (): Promise<void> => {
    await clienteApi.post('/auth/logout')
  },

  obtenerPerfil: async (): Promise<Usuario> => {
    const respuesta = await clienteApi.get<UsuarioBackend>('/auth/me')
    return mapearUsuario(respuesta.data)
  },
}