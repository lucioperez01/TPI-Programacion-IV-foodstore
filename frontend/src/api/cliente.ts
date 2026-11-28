import axios from 'axios'

// Cliente HTTP con credenciales (cookies)
const clienteApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Interceptor para manejar errores de autenticación
clienteApi.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    // Si recibimos 401, la sesión expiró o es inválida
    // Pero NO limpiar sesión si es la petición de checkSession (/auth/me)
    if (error.response?.status === 401) {
      const url = error.config?.url || ''
      if (!url.endsWith('/auth/me')) {
        // Limpiar el store de autenticación para cualquier otro 401
        localStorage.removeItem('auth-storage')
      }
    }
    
    return Promise.reject(error)
  }
)

export default clienteApi