import { useEffect, useRef } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { ProtectedRoute } from './ProtectedRoute'
import { PaginaLogin, PaginaRegistro } from '@/features/autenticacion'
import { useAuth } from '@/features/autenticacion/hooks/useAuth'
import { useAuthStore } from '@/stores/autenticacion.store'
import { Catalogo } from '@/features/catalogo/pages/Catalogo'
import { Carrito } from '@/features/carrito/pages/Carrito'
import { Checkout } from '@/features/pedidos/pages/Checkout'
import { MisPedidos } from '@/features/pedidos/pages/MisPedidos'
import { AdminPanel } from '@/features/admin/pages/AdminPanel'
import { AdminPedidos } from '@/features/admin/pages/AdminPedidos'
import { AdminUsuarios } from '@/features/admin/pages/AdminUsuarios'
import { AdminProductos } from '@/features/admin/pages/AdminProductos'
import { AdminCategorias } from '@/features/admin/pages/AdminCategorias'
import { Header } from '@/components/Header'

// Ref global para evitar múltiples llamadas en StrictMode
let checkSessionLlamado = false

export function AppRouter() {
  const checkSession = useAuthStore((state) => state.checkSession)
  const yaVerificado = useRef(checkSessionLlamado)

  // Verificar sesión UNA sola vez al montar la app
  useEffect(() => {
    if (!yaVerificado.current && !checkSessionLlamado) {
      checkSessionLlamado = true
      yaVerificado.current = true
      checkSession()
    }
  }, [checkSession])

  return (
    <>
      <Header />
      <Routes>
        {/* Ruta pública - Catálogo */}
        <Route path="/" element={<Catalogo />} />

        {/* Rutas de autenticación (redirigir si ya autenticado) */}
        <Route path="/login" element={<LoginRedirect />} />
        <Route path="/registro" element={<RegistroRedirect />} />

        {/* Rutas protegidas para clientes (requieren sesión) */}
        <Route path="/carrito" element={<ProtectedRoute><Carrito /></ProtectedRoute>} />
        <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
        <Route path="/mis-pedidos" element={<ProtectedRoute><MisPedidos /></ProtectedRoute>} />

        {/* Rutas protegidas para administradores */}
        <Route path="/admin" element={
          <ProtectedRoute rolRequerido="admin"><AdminPanel /></ProtectedRoute>
        } />
        <Route path="/admin/pedidos" element={
          <ProtectedRoute rolRequerido="admin"><AdminPedidos /></ProtectedRoute>
        } />
        <Route path="/admin/usuarios" element={
          <ProtectedRoute rolRequerido="admin"><AdminUsuarios /></ProtectedRoute>
        } />
        <Route path="/admin/productos" element={
          <ProtectedRoute rolRequerido="admin"><AdminProductos /></ProtectedRoute>
        } />
        <Route path="/admin/categorias" element={
          <ProtectedRoute rolRequerido="admin"><AdminCategorias /></ProtectedRoute>
        } />

        {/* Página de unauthorized */}
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        {/* Ruta no encontrada */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

function LoginRedirect() {
  const { usuario } = useAuth()
  if (usuario) {
    return <Navigate to={usuario.rol === 'admin' ? '/admin' : '/'} replace />
  }
  return <PaginaLogin />
}

function RegistroRedirect() {
  const { usuario } = useAuth()
  if (usuario) {
    return <Navigate to={usuario.rol === 'admin' ? '/admin' : '/'} replace />
  }
  return <PaginaRegistro />
}

function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-4">Acceso denegado</h1>
        <p className="text-gray-600 mb-8">No tienes permisos para acceder a esta página</p>
        <a href="/" className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
          Volver al inicio
        </a>
      </div>
    </div>
  )
}
