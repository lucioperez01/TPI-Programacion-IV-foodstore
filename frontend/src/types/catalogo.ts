export interface Categoria {
  id: number
  nombre: string
  descripcion: string
  activa: boolean
}

export interface Producto {
  id: number
  categoria_id: number
  categoria?: {
    id: number
    nombre: string
    descripcion: string
    activo: boolean
  }
  nombre: string
  descripcion: string
  precio_base: number
  imagen_url: string
  stock: number
  disponible: boolean
  activo: boolean
}

export interface DatosCrearCategoria {
  nombre: string
  descripcion?: string
}

export interface DatosActualizarCategoria {
  nombre?: string
  descripcion?: string
}

export interface DatosCrearProducto {
  categoria_id: number
  nombre: string
  descripcion?: string
  precio_base: number
  imagen_url?: string
  stock?: number
  disponible?: boolean
}

export interface DatosActualizarProducto {
  categoria_id?: number
  nombre?: string
  descripcion?: string
  precio_base?: number
  imagen_url?: string
  stock?: number
  disponible?: boolean
}

export interface RespuestaPaginada<T> {
  total: number
  items: T[]
}