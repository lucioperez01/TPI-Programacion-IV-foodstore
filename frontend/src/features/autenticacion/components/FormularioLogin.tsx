import { useForm } from '@tanstack/react-form'
import { useLogin } from '../hooks/useLogin'
import { useState } from 'react'
import type { AxiosError } from 'axios'

export function FormularioLogin() {
  const loginMutation = useLogin()
  const [error, setError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: {
      usuario: '',
      contrasena: '',
    },
    onSubmit: async ({ value }) => {
      try {
        setError(null)
        await loginMutation.mutateAsync(value)
      } catch (err: unknown) {
        const error = err as AxiosError<{ detail: string }>
        const mensaje = error.response?.data?.detail || 'Error al iniciar sesión'
        setError(mensaje)
      }
    },
  })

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

      {/* Botón Submit */}
      <button
        type="submit"
        disabled={loginMutation.isPending}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition font-medium"
      >
        {loginMutation.isPending ? 'Iniciando sesión...' : 'Iniciar Sesión'}
      </button>
    </form>
  )
}