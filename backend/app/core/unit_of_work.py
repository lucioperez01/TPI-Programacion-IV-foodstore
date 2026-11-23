from sqlmodel import Session
from .database import fabrica_sesiones


class UnitOfWork:
    """Unit of Work base que maneja transacciones con context manager."""
    
    def __enter__(self):
        """Inicializar la sesión al entrar al contexto."""
        self.sesion = fabrica_sesiones()
        return self
    
    def __exit__(self, tipo_excepcion, valor_excepcion, traceback_excepcion):
        """Hacer commit o rollback al salir del contexto."""
        if tipo_excepcion is not None:
            # Hubo una excepción, hacer rollback
            self.sesion.rollback()
        else:
            # No hubo excepción, hacer commit
            self.sesion.commit()
        
        # Cerrar la sesión siempre
        self.sesion.close()
