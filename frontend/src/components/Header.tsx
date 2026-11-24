import { Link } from 'react-router-dom'
import { useAuth } from '@/features/autenticacion/hooks/useAuth'
import { useCarrito } from '@/features/carrito/hooks/useCarrito'

export function Header() {
  const { usuario, cerrarSesion } = useAuth()
  const { totalItems } = useCarrito()

  return (
    <header className="bg-white shadow-sm border-b">
      <nav className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="text-2xl font-bold text-blue-600">
            🛒 Tienda
          </Link>

          {/* Navegación */}
          <div className="flex items-center gap-6">
            {!usuario ? (
              // Usuario no autenticado
              <>
                <Link to="/login" className="text-gray-700 hover:text-blue-600">
                  Iniciar Sesión
                </Link>
                <Link
                  to="/registro"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                  Registrarse
                </Link>
              </>
            ) : (
              // Usuario autenticado
              <>
                {/* Enlaces para todos los usuarios autenticados */}
                <Link to="/" className="text-gray-700 hover:text-blue-600">
                  Catálogo
                </Link>
                <Link to="/carrito" className="text-gray-700 hover:text-blue-600 relative">
                  Carrito
                  {totalItems > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {totalItems}
                    </span>
                  )}
                </Link>
                <Link to="/mis-pedidos" className="text-gray-700 hover:text-blue-600">
                  Mis Pedidos
                </Link>

                {/* Enlace solo para admin */}
                {usuario.rol === 'admin' && (
                  <Link to="/admin" className="text-purple-600 hover:text-purple-700 font-medium">
                    Panel Admin
                  </Link>
                )}

                {/* Info del usuario y logout */}
                <div className="flex items-center gap-4 pl-4 border-l">
                  <span className="text-sm text-gray-600">
                    {usuario.usuario}
                  </span>
                  <button
                    onClick={cerrarSesion}
                    className="text-red-600 hover:text-red-700 text-sm"
                  >
                    Cerrar Sesión
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  )
}
