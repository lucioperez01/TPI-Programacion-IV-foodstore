import clienteApi from './cliente'
import type { 
  Pedido, 
  DatosCrearPedido, 
  RespuestaPaginada 
} from '@/types/pedidos'

export const apiPedidos = {
  crearPedido: async (datos: DatosCrearPedido): Promise<Pedido> => {
    const respuesta = await clienteApi.post<Pedido>('/pedidos/', datos)
    return respuesta.data
  },

  obtenerMisPedidos: async (filtros?: {
    skip?: number
    limit?: number
  }): Promise<RespuestaPaginada<Pedido>> => {
    const respuesta = await clienteApi.get<RespuestaPaginada<Pedido>>('/pedidos/', {
      params: filtros,
    })
    return respuesta.data
  },

  obtenerTodosLosPedidos: async (filtros?: {
    estado?: string
    skip?: number
    limit?: number
  }): Promise<RespuestaPaginada<Pedido>> => {
    const respuesta = await clienteApi.get<RespuestaPaginada<Pedido>>('/pedidos/', {
      params: filtros,
    })
    return respuesta.data
  },

  obtenerPedido: async (id: number): Promise<Pedido> => {
    const respuesta = await clienteApi.get<Pedido>(`/pedidos/${id}`)
    return respuesta.data
  },

  cambiarEstado: async (id: number, estado: string): Promise<Pedido> => {
    const respuesta = await clienteApi.patch<Pedido>(`/pedidos/${id}/estado`, { estado })
    return respuesta.data
  },

  cancelarPedido: async (id: number): Promise<Pedido> => {
    const respuesta = await clienteApi.patch<Pedido>(`/pedidos/${id}/estado`, { estado: 'CANCELADO' })
    return respuesta.data
  },

  obtenerResumen: async () => {
    const respuesta = await clienteApi.get('/pedidos/resumen')
    return respuesta.data
  },
}