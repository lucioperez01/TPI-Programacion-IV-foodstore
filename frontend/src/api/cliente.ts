import axios from 'axios'

console.log('🔧 API URL configurada:', import.meta.env.VITE_API_URL)

// Cliente HTTP con credenciales (cookies)
const clienteApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:9000/api/v1',
  withCredentials: true, // Necesario para enviar cookies HttpOnly
  headers: {
    'Content-Type': 'application/json',
  },
})

// Interceptor para request - agregar logs
clienteApi.interceptors.request.use(
  (config) => {
    console.log('📤 Enviando request:', {
      url: config.url,
      method: config.method,
      baseURL: config.baseURL,
      data: config.data
    })
    return config
  },
  (error) => {
    console.error('❌ Error en request:', error)
    return Promise.reject(error)
  }
)

// Interceptor para manejar errores de autenticación
clienteApi.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    // Si recibimos 401, la sesión expiró o es inválida
    if (error.response?.status === 401) {
      // Limpiar el store de autenticación
      localStorage.removeItem('auth-storage')
      
      // NO redirigir automáticamente aquí
      // Deja que useAuth detecte que no hay usuario y maneje la navegación
    }
    
    return Promise.reject(error)
  }
)

export default clienteApi