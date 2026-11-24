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
  (respuesta) => {
    console.log('✅ Respuesta recibida:', {
      url: respuesta.config.url,
      status: respuesta.status,
      data: respuesta.data
    })
    return respuesta
  },
  (error) => {
    console.error('❌ Error en respuesta:', {
      url: error.config?.url,
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    })
    
    // Si recibe 401, redirigir a login
    if (error.response?.status === 401) {
      // Limpiar estado de autenticación
      localStorage.removeItem('usuario')
      
      // Redirigir a login si no está ya ahí
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default clienteApi