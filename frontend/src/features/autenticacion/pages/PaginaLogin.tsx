import { Link } from 'react-router-dom'
import { FormularioLogin } from '../components/FormularioLogin'

export function PaginaLogin() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            🍕 Food Store
          </h1>
          <h2 className="text-2xl font-bold text-gray-800">
            Iniciar Sesión
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Ingresa tus credenciales para acceder a tu cuenta
          </p>
        </div>

        {/* Formulario */}
        <div className="bg-white py-8 px-6 shadow-lg rounded-lg border border-gray-200">
          <FormularioLogin />

          {/* Link a Registro */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              ¿No tienes cuenta?{' '}
              <Link
                to="/registro"
                className="font-medium text-blue-600 hover:text-blue-500 transition"
              >
                Regístrate aquí
              </Link>
            </p>
          </div>
        </div>

        {/* Info de prueba */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm">
          <p className="font-medium text-blue-900 mb-2">
            💡 Usuarios de prueba:
          </p>
          <div className="space-y-1 text-blue-800">
            <p>
              <strong>Admin:</strong> admin / admin123
            </p>
            <p>
              <strong>Cliente:</strong> cliente / cliente123
            </p>
            <p className="text-xs pt-3 text-blue-900/30">
              Importante correr: <strong>python -m app.db.seed</strong> para crear los usuarios de prueba.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}