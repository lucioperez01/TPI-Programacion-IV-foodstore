import { Link } from 'react-router-dom'
import { FormularioRegistro } from '../components/FormularioRegistro'

export function PaginaRegistro() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            🍕 Food Store
          </h1>
          <h2 className="text-2xl font-bold text-gray-800">
            Crear Cuenta
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Completa el formulario para registrarte
          </p>
        </div>

        {/* Formulario */}
        <div className="bg-white py-8 px-6 shadow-lg rounded-lg border border-gray-200">
          <FormularioRegistro />

          {/* Link a Login */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              ¿Ya tienes cuenta?{' '}
              <Link
                to="/login"
                className="font-medium text-blue-600 hover:text-blue-500 transition"
              >
                Inicia sesión aquí
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}