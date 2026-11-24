import { Routes, Route, Navigate } from 'react-router-dom'
import { PaginaLogin, PaginaRegistro } from './features/autenticacion'
import { useAuth } from './features/autenticacion/hooks/useAuth'

function App() {
  const { autenticado, cargando } = useAuth()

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
      <Routes>
        {/* Ruta pública - Catálogo */}
        <Route path="/" element={<div>Catálogo (próximamente)</div>} />
        
        {/* Rutas de autenticación */}
        <Route 
          path="/login" 
          element={autenticado ? <Navigate to="/" replace /> : <PaginaLogin />} 
        />
        <Route 
          path="/registro" 
          element={autenticado ? <Navigate to="/" replace /> : <PaginaRegistro />} 
        />
        
        {/* Rutas protegidas para clientes */}
        <Route 
          path="/carrito" 
          element={!autenticado ? <Navigate to="/login" replace /> : <div>Carrito (próximamente)</div>} 
        />
        <Route 
          path="/checkout" 
          element={!autenticado ? <Navigate to="/login" replace /> : <div>Checkout (próximamente)</div>} 
        />
        <Route 
          path="/mis-pedidos" 
          element={!autenticado ? <Navigate to="/login" replace /> : <div>Mis Pedidos (próximamente)</div>} 
        />
        
        {/* Rutas protegidas para administradores */}
        <Route 
          path="/admin" 
          element={!autenticado ? <Navigate to="/login" replace /> : <div>Panel Admin (próximamente)</div>} 
        />
        
        {/* Ruta no encontrada */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

export default App