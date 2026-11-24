import clienteApi from './cliente'
import type { Usuario, RespuestaPaginada } from '@/types/autenticacion'

export const apiAdmin = {
  // === USUARIOS ===
  
  obtenerUsuarios: async (filtros?: {
    skip?: number
    limit?: number
  }): Promise<RespuestaPaginada<Usuario>> => {
    const respuesta = await clienteApi.get<RespuestaPaginada<Usuario>>('/usuarios/', {
      params: filtros,
    })
    return respuesta.data
  },

  activarUsuario: async (id: number): Promise<Usuario> => {
    const respuesta = await clienteApi.patch<Usuario>(`/usuarios/${id}/activar`)
    return respuesta.data
  },

  desactivarUsuario: async (id: number): Promise<Usuario> => {
    const respuesta = await clienteApi.patch<Usuario>(`/usuarios/${id}/desactivar`)
    return respuesta.data
  },

  // === RESUMEN ===
  
  obtenerResumenPedidos: async () => {
    const respuesta = await clienteApi.get('/pedidos/resumen')
    return respuesta.data
  },
}