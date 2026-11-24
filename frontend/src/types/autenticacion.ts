export interface Usuario {
  id: number
  usuario: string
  email: string
  nombreCompleto: string
  rol: 'admin' | 'user'
  desactivado: boolean
}

export interface DatosRegistro {
  usuario: string
  email: string
  contrasena: string
  nombreCompleto: string
}

export interface DatosLogin {
  usuario: string
  contrasena: string
}

export interface RespuestaPaginada<T> {
  total: number
  items: T[]
}

// Interfaz para la respuesta del backend (campos en inglés)
export interface UsuarioBackend {
  id: number
  username: string
  email: string
  full_name: string
  role: 'admin' | 'user'
  disabled: boolean
}