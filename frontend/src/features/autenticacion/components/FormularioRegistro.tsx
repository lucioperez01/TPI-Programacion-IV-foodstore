import { useForm } from '@tanstack/react-form'
import { useRegister } from '../hooks/useRegister'
import { useState } from 'react'
import type { AxiosError } from 'axios'

export function FormularioRegistro() {
  const registerMutation = useRegister()
  const [error, setError] = useState<string | null>(null)
  const [exito, setExito] = useState(false)

  const form = useForm({
    defaultValues: {
      usuario: '',
      email: '',
      contrasena: '',
      confirmarContrasena: '',
      nombreCompleto: '',
    },
    onSubmit: async ({ value }) => {
      try {
        setError(null)
        
        // Validar que las contraseñas coincidan
        if (value.contrasena !== value.confirmarContrasena) {
          setError('Las contraseñas no coinciden')
          return
        }

        // Enviar al backend
        await registerMutation.mutateAsync({
          usuario: value.usuario,
          email: value.email,
          contrasena: value.contrasena,
          nombreCompleto: value.nombreCompleto,
        })

        setExito(true)
        
        // Resetear formulario
        form.reset()
      } catch (err: unknown) {
        const error = err as AxiosError<{ detail: string }>
        const mensaje = error.response?.data?.detail || 'Error al registrar usuario'
        setError(mensaje)
      }
    },
  })

  if (exito) {
    return (
      <div className="text-center space-y-4">
        <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-lg">
          ¡Registro exitoso! Ya puedes iniciar sesión.
        </div>
        <a
          href="/login"
          className="inline-block w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition font-medium"
        >
          Ir a Iniciar Sesión
        </a>
      </div>
    )
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        form.handleSubmit()
      }}
      className="space-y-6"
    >
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Campo Usuario */}
      <form.Field
        name="usuario"
        validators={{
          onChange: ({ value }) => {
            if (!value) return 'El usuario es requerido'
            if (value.length < 3) return 'Mínimo 3 caracteres'
            return undefined
          },
        }}
      >
        {(field) => (
          <div>
            <label
              htmlFor={field.name}
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Usuario
            </label>
            <input
              id={field.name}
              type="text"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              placeholder="tu_usuario"
            />
            {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
              <p className="mt-1 text-sm text-red-600">
                {field.state.meta.errors.join(', ')}
              </p>
            )}
          </div>
        )}
      </form.Field>

      {/* Campo Email */}
      <form.Field
        name="email"
        validators={{
          onChange: ({ value }) => {
            if (!value) return 'El email es requerido'
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
              return 'Email inválido'
            }
            return undefined
          },
        }}
      >
        {(field) => (
          <div>
            <label
              htmlFor={field.name}
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Email
            </label>
            <input
              id={field.name}
              type="email"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              placeholder="tu@email.com"
            />
            {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
              <p className="mt-1 text-sm text-red-600">
                {field.state.meta.errors.join(', ')}
              </p>
            )}
          </div>
        )}
      </form.Field>

      {/* Campo Nombre Completo */}
      <form.Field
        name="nombreCompleto"
        validators={{
          onChange: ({ value }) => {
            if (!value) return 'El nombre es requerido'
            if (value.length < 2) return 'Mínimo 2 caracteres'
            return undefined
          },
        }}
      >
        {(field) => (
          <div>
            <label
              htmlFor={field.name}
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Nombre Completo
            </label>
            <input
              id={field.name}
              type="text"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              placeholder="Juan Pérez"
            />
            {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
              <p className="mt-1 text-sm text-red-600">
                {field.state.meta.errors.join(', ')}
              </p>
            )}
          </div>
        )}
      </form.Field>

      {/* Campo Contraseña */}
      <form.Field
        name="contrasena"
        validators={{
          onChange: ({ value }) => {
            if (!value) return 'La contraseña es requerida'
            if (value.length < 8) return 'Mínimo 8 caracteres'
            return undefined
          },
        }}
      >
        {(field) => (
          <div>
            <label
              htmlFor={field.name}
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Contraseña
            </label>
            <input
              id={field.name}
              type="password"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              placeholder="••••••••"
            />
            {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
              <p className="mt-1 text-sm text-red-600">
                {field.state.meta.errors.join(', ')}
              </p>
            )}
          </div>
        )}
      </form.Field>

      {/* Campo Confirmar Contraseña */}
      <form.Field
        name="confirmarContrasena"
        validators={{
          onChange: ({ value }) => {
            if (!value) return 'Confirma tu contraseña'
            return undefined
          },
        }}
      >
        {(field) => (
          <div>
            <label
              htmlFor={field.name}
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Confirmar Contraseña
            </label>
            <input
              id={field.name}
              type="password"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              placeholder="••••••••"
            />
            {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
              <p className="mt-1 text-sm text-red-600">
                {field.state.meta.errors.join(', ')}
              </p>
            )}
          </div>
        )}
      </form.Field>

      {/* Botón Submit */}
      <button
        type="submit"
        disabled={registerMutation.isPending}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition font-medium"
      >
        {registerMutation.isPending ? 'Registrando...' : 'Registrarse'}
      </button>
    </form>
  )
}