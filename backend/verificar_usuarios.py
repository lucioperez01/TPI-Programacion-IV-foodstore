"""Verificar usuarios en la base de datos."""
from app.core.database import motor
from app.modules.usuarios.models import Usuario
from sqlmodel import Session, select

def verificar_usuarios():
    """Verificar usuarios creados."""
    with Session(motor) as sesion:
        stmt = select(Usuario)
        usuarios = sesion.exec(stmt).all()
        print(f"\nUsuarios en la base de datos: {len(usuarios)}")
        for usuario in usuarios:
            print(f"  - {usuario.username} ({usuario.email})")
            print(f"    Rol: {usuario.rol}")
            print(f"    Activo: {'Sí' if not usuario.disabled else 'No'}")
            print()

if __name__ == "__main__":
    verificar_usuarios()
