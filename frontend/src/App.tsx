import { Routes, Route, Navigate } from 'react-router-dom'
import { PaginaLogin, PaginaRegistro } from './features/autenticacion'
import { useAuth } from './features/autenticacion/hooks/useAuth'
import { Catalogo } from './features/catalogo/pages/Catalogo'
import { Carrito } from './features/carrito/pages/Carrito'
import { Checkout } from './features/pedidos/pages/Checkout'
import { MisPedidos } from './features/pedidos/pages/MisPedidos'
import { AdminPanel } from './features/admin/pages/AdminPanel'
import { AdminPedidos } from './features/admin/pages/AdminPedidos'
import { AdminUsuarios } from './features/admin/pages/AdminUsuarios'
import { AdminProductos } from './features/admin/pages/AdminProductos'
import { AdminCategorias } from './features/admin/pages/AdminCategorias'
import { Header } from './components/Header'

function App() {
  const { autenticado, cargando, usuario } = useAuth()

  // Mostrar loader mientras verifica autenticación
  if (cargando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Cargando...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <Routes>
        {/* Ruta pública - Catálogo */}
        <Route path="/" element={<Catalogo />} />
        
        {/* Rutas de autenticación */}
        <Route 
          path="/login" 
          element={
            autenticado 
              ? usuario?.rol === 'admin' 
                ? <Navigate to="/admin" replace /> 
                : <Navigate to="/" replace />
              : <PaginaLogin />
          } 
        />
        <Route 
          path="/registro" 
          element={
            autenticado 
              ? usuario?.rol === 'admin' 
                ? <Navigate to="/admin" replace /> 
                : <Navigate to="/" replace />
              : <PaginaRegistro />
          } 
        />
        
        {/* Rutas protegidas para clientes */}
        <Route 
          path="/carrito" 
          element={!autenticado ? <Navigate to="/login" replace /> : <Carrito />} 
        />
        <Route 
          path="/checkout" 
          element={!autenticado ? <Navigate to="/login" replace /> : <Checkout />} 
        />
        <Route 
          path="/mis-pedidos" 
          element={!autenticado ? <Navigate to="/login" replace /> : <MisPedidos />} 
        />
        
        {/* Rutas protegidas para administradores */}
        <Route 
          path="/admin" 
          element={
            !autenticado 
              ? <Navigate to="/login" replace /> 
              : usuario?.rol === 'admin'
              ? <AdminPanel />
              : <Navigate to="/" replace />
          } 
        />
        <Route 
          path="/admin/pedidos" 
          element={
            !autenticado 
              ? <Navigate to="/login" replace /> 
              : usuario?.rol === 'admin'
              ? <AdminPedidos />
              : <Navigate to="/" replace />
          } 
        />
        <Route 
          path="/admin/usuarios" 
          element={
            !autenticado 
              ? <Navigate to="/login" replace /> 
              : usuario?.rol === 'admin'
              ? <AdminUsuarios />
              : <Navigate to="/" replace />
          } 
        />
        <Route 
          path="/admin/productos" 
          element={
            !autenticado 
              ? <Navigate to="/login" replace /> 
              : usuario?.rol === 'admin'
              ? <AdminProductos />
              : <Navigate to="/" replace />
          } 
        />
        <Route 
          path="/admin/categorias" 
          element={
            !autenticado 
              ? <Navigate to="/login" replace /> 
              : usuario?.rol === 'admin'
              ? <AdminCategorias />
              : <Navigate to="/" replace />
          } 
        />
        
        {/* Ruta no encontrada */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

export default App
