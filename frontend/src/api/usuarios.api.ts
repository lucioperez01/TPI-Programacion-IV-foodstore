import clienteApi from './cliente'
import type { Usuario } from '@/types/usuarios'
import type { RespuestaPaginada } from '@/types/paginacion'

export const apiUsuarios = {
  // Obtener todos los usuarios (admin)
  obtenerTodosLosUsuarios: async (params?: {
    skip?: number
    limit?: number
  }): Promise<RespuestaPaginada<Usuario>> => {
    const respuesta = await clienteApi.get<RespuestaPaginada<Usuario>>('/admin/usuarios/', {
      params,
    })
    return respuesta.data
  },

  // Obtener usuario específico
  obtenerUsuario: async (id: number): Promise<Usuario> => {
    const respuesta = await clienteApi.get<Usuario>(`/admin/usuarios/${id}`)
    return respuesta.data
  },

  // Activar usuario
  activarUsuario: async (id: number): Promise<Usuario> => {
    const respuesta = await clienteApi.post<Usuario>(`/admin/usuarios/${id}/activar`)
    return respuesta.data
  },

  // Desactivar usuario
  desactivarUsuario: async (id: number): Promise<Usuario> => {
    const respuesta = await clienteApi.post<Usuario>(`/admin/usuarios/${id}/desactivar`)
    return respuesta.data
  },
}
