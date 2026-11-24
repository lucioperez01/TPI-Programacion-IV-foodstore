import clienteApi from './cliente'
import type { 
  Categoria, 
  Producto, 
  DatosCrearCategoria, 
  DatosActualizarCategoria,
  DatosCrearProducto,
  DatosActualizarProducto,
  RespuestaPaginada 
} from '@/types/catalogo'

export const apiCatalogo = {
  // === CATEGORÍAS ===
  
  obtenerCategorias: async (): Promise<Categoria[]> => {
    const respuesta = await clienteApi.get<Categoria[]>('/categorias/')
    return respuesta.data
  },

  obtenerCategoria: async (id: number): Promise<Categoria> => {
    const respuesta = await clienteApi.get<Categoria>(`/categorias/${id}`)
    return respuesta.data
  },

  crearCategoria: async (datos: DatosCrearCategoria): Promise<Categoria> => {
    const respuesta = await clienteApi.post<Categoria>('/categorias/', datos)
    return respuesta.data
  },

  actualizarCategoria: async (id: number, datos: DatosActualizarCategoria): Promise<Categoria> => {
    const respuesta = await clienteApi.put<Categoria>(`/categorias/${id}`, datos)
    return respuesta.data
  },

  eliminarCategoria: async (id: number): Promise<void> => {
    await clienteApi.delete(`/categorias/${id}`)
  },

  // === PRODUCTOS ===
  
  obtenerProductos: async (filtros?: {
    nombre?: string
    categoria_id?: number
    disponible?: boolean
    skip?: number
    limit?: number
  }): Promise<RespuestaPaginada<Producto>> => {
    const respuesta = await clienteApi.get<RespuestaPaginada<Producto>>('/productos/', {
      params: filtros,
    })
    return respuesta.data
  },

  obtenerProducto: async (id: number): Promise<Producto> => {
    const respuesta = await clienteApi.get<Producto>(`/productos/${id}`)
    return respuesta.data
  },

  crearProducto: async (datos: DatosCrearProducto): Promise<Producto> => {
    const respuesta = await clienteApi.post<Producto>('/productos/', datos)
    return respuesta.data
  },

  actualizarProducto: async (id: number, datos: DatosActualizarProducto): Promise<Producto> => {
    const respuesta = await clienteApi.put<Producto>(`/productos/${id}`, datos)
    return respuesta.data
  },

  actualizarStock: async (id: number, stock: number, disponible?: boolean): Promise<Producto> => {
    const respuesta = await clienteApi.patch<Producto>(`/productos/${id}/stock`, {
      stock,
      disponible,
    })
    return respuesta.data
  },

  eliminarProducto: async (id: number): Promise<void> => {
    await clienteApi.delete(`/productos/${id}`)
  },
}