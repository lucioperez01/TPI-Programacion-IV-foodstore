from sqlmodel import select, col, func
from app.core.repositorio_base import RepositorioBase
from .models import Usuario


class RepositorioUsuario(RepositorioBase[Usuario]):
    """Repositorio específico para operaciones de usuarios."""
    
    def buscar(
        self,
        username: str | None = None,
        role: str | None = None,
        saltar: int = 0,
        limite: int = 20
    ) -> tuple[list[Usuario], int]:
        """
        Buscar usuarios con filtros y paginación.
        
        Args:
            username: Filtro por username (búsqueda parcial)
            role: Filtro por rol
            saltar: Número de registros a saltar (paginación)
            limite: Número máximo de registros a retornar
            
        Returns:
            Tupla con (lista de usuarios, total de registros)
        """
        # Consulta base
        sentencia = select(Usuario)
        
        # Aplicar filtros opcionales
        if username:
            sentencia = sentencia.where(col(Usuario.username).contains(username))
        
        if role is not None:
            sentencia = sentencia.where(Usuario.role == role)
        
        # Contar total antes de paginar
        sentencia_count = select(func.count()).select_from(Usuario)
        if username:
            sentencia_count = sentencia_count.where(col(Usuario.username).contains(username))
        if role is not None:
            sentencia_count = sentencia_count.where(Usuario.role == role)
        total = self.sesion.exec(sentencia_count).one()
        
        # Aplicar paginación
        sentencia = sentencia.offset(saltar).limit(min(limite, 100))
        usuarios = self.sesion.exec(sentencia).all()
        
        return usuarios, total
    
    def contar_admins_activos(self) -> int:
        """
        Contar cuántos administradores están activos.
        
        Returns:
            Número de administradores activos
        """
        sentencia = (
            select(func.count())
            .select_from(Usuario)
            .where(Usuario.role == "admin")
            .where(Usuario.disabled == False)
        )
        return self.sesion.exec(sentencia).one()
