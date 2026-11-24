from app.core.unit_of_work import UnitOfWork
from .repositorio import RepositorioUsuario
from .models import Usuario


class UnitOfWorkUsuario(UnitOfWork):
    """Unit of Work específico para el módulo de usuarios."""
    
    @property
    def usuarios(self) -> RepositorioUsuario:
        """Obtener el repositorio de usuarios."""
        return RepositorioUsuario(self.sesion, Usuario)
