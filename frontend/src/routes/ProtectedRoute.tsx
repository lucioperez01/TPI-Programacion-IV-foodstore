import { Navigate } from 'react-router-dom'
import { useAuth } from '@/features/autenticacion/hooks/useAuth'

interface ProtectedRouteProps {
  children: React.ReactNode
  rolRequerido?: 'admin' | 'user'
}

export function ProtectedRoute({ children, rolRequerido }: ProtectedRouteProps) {
  const { autenticado, cargando, usuario } = useAuth()

  if (cargando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Cargando...</div>
      </div>
    )
  }

  if (!autenticado) {
    return <Navigate to="/login" replace />
  }

  // Si requiere rol específico y no coincide
  if (rolRequerido && usuario?.rol !== rolRequerido) {
    return <Navigate to="/unauthorized" replace />
  }

  return <>{children}</>
}
