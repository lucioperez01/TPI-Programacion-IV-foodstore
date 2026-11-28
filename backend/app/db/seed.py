"""Script de seed para poblar la base de datos con datos iniciales."""

# Importar el módulo de modelos para registrar todos en SQLModel
from app.modules import Usuario, Categoria, Producto, Pedido, DetallePedido

from sqlmodel import Session, select
from app.core.database import crear_tablas, motor
from app.core.seguridad import hash_contrasena


def seed():
    """Ejecutar seed de datos iniciales."""
    print("=== Iniciando seed de base de datos ===\n")
    
    # Crear tablas
    print("Creando tablas...")
    crear_tablas()
    print("✓ Tablas creadas\n")
    
    with Session(motor) as session:
        # Crear usuario administrador
        print("Creando usuario administrador...")
        stmt = select(Usuario).where(Usuario.username == "admin")
        admin = session.exec(stmt).first()
        
        if not admin:
            admin = Usuario(
                username="admin",
                email="admin@foodstore.com",
                full_name="Administrador",
                hashed_password=hash_contrasena("Admin1234!"),
                role="admin",
                disabled=False
            )
            session.add(admin)
            session.commit()
            session.refresh(admin)
            print("✓ Usuario admin creado (admin / Admin1234!)")
        else:
            print("✓ Usuario admin ya existe")
        
        # Crear usuario cliente
        print("\nCreando usuario cliente...")
        stmt = select(Usuario).where(Usuario.username == "cliente")
        cliente = session.exec(stmt).first()
        
        if not cliente:
            cliente = Usuario(
                username="cliente",
                email="cliente@foodstore.com",
                full_name="Cliente de Prueba",
                hashed_password=hash_contrasena("cliente123"),
                role="user",
                disabled=False
            )
            session.add(cliente)
            session.commit()
            session.refresh(cliente)
            print("✓ Usuario cliente creado (cliente / cliente123)")
        else:
            print("✓ Usuario cliente ya existe")
        
        # Crear categorías
        print("\nCreando categorías...")
        categorias_data = [
            {"nombre": "Pizzas", "descripcion": "Pizzas artesanales"},
            {"nombre": "Hamburguesas", "descripcion": "Hamburguesas gourmet"},
            {"nombre": "Bebidas", "descripcion": "Bebidas frías y calientes"},
            {"nombre": "Postres", "descripcion": "Postres caseros"},
        ]
        
        categorias_creadas = []
        for cat_data in categorias_data:
            stmt = select(Categoria).where(Categoria.nombre == cat_data["nombre"])
            categoria = session.exec(stmt).first()
            
            if not categoria:
                categoria = Categoria(
                    nombre=cat_data["nombre"],
                    descripcion=cat_data["descripcion"],
                    activo=True
                )
                session.add(categoria)
                session.commit()
                session.refresh(categoria)
                print(f"✓ Categoría '{categoria.nombre}' creada")
            else:
                print(f"✓ Categoría '{categoria.nombre}' ya existe")
            
            categorias_creadas.append(categoria)
        
        # Crear productos
        print("\nCreando productos...")
        productos_data = [
            # Pizzas
            {"categoria": "Pizzas", "nombre": "Pizza Margherita", "descripcion": "Salsa de tomate, mozzarella, albahaca", "precio_base": 12.50, "stock": 50},
            {"categoria": "Pizzas", "nombre": "Pizza Pepperoni", "descripcion": "Salsa de tomate, mozzarella, pepperoni", "precio_base": 14.00, "stock": 45},
            {"categoria": "Pizzas", "nombre": "Pizza Cuatro Quesos", "descripcion": "Mozzarella, gorgonzola, parmesano, provolone", "precio_base": 15.50, "stock": 30},
            
            # Hamburguesas
            {"categoria": "Hamburguesas", "nombre": "Hamburguesa Clásica", "descripcion": "Carne, lechuga, tomate, cebolla, queso cheddar", "precio_base": 9.50, "stock": 60},
            {"categoria": "Hamburguesas", "nombre": "Hamburguesa BBQ", "descripcion": "Carne, bacon, cebolla caramelizada, salsa BBQ", "precio_base": 11.00, "stock": 40},
            {"categoria": "Hamburguesas", "nombre": "Hamburguesa Vegetariana", "descripcion": "Medallón de lentejas, lechuga, tomate, salsa especial", "precio_base": 10.00, "stock": 25},
            
            # Bebidas
            {"categoria": "Bebidas", "nombre": "Coca-Cola 500ml", "descripcion": "Gaseosa Coca-Cola", "precio_base": 2.50, "stock": 100},
            {"categoria": "Bebidas", "nombre": "Agua Mineral 500ml", "descripcion": "Agua mineral sin gas", "precio_base": 1.50, "stock": 150},
            {"categoria": "Bebidas", "nombre": "Cerveza Artesanal", "descripcion": "Cerveza artesanal IPA 500ml", "precio_base": 5.00, "stock": 35},
            
            # Postres
            {"categoria": "Postres", "nombre": "Tiramisú", "descripcion": "Postre italiano con café y mascarpone", "precio_base": 6.50, "stock": 20},
            {"categoria": "Postres", "nombre": "Brownie con Helado", "descripcion": "Brownie de chocolate con helado de vainilla", "precio_base": 7.00, "stock": 25},
            {"categoria": "Postres", "nombre": "Cheesecake", "descripcion": "Cheesecake de frutos rojos", "precio_base": 6.00, "stock": 15},
        ]
        
        # Crear mapa de categorías por nombre
        categorias_map = {cat.nombre: cat for cat in categorias_creadas}
        
        for prod_data in productos_data:
            stmt = select(Producto).where(Producto.nombre == prod_data["nombre"])
            producto = session.exec(stmt).first()
            
            if not producto:
                categoria = categorias_map.get(prod_data["categoria"])
                if categoria:
                    producto = Producto(
                        categoria_id=categoria.id,
                        nombre=prod_data["nombre"],
                        descripcion=prod_data["descripcion"],
                        precio_base=prod_data["precio_base"],
                        stock=prod_data["stock"],
                        disponible=True,
                        activo=True,
                        imagen_url=f"https://via.placeholder.com/300x200?text={prod_data['nombre'].replace(' ', '+')}"
                    )
                    session.add(producto)
                    session.commit()
                    session.refresh(producto)
                    print(f"✓ Producto '{producto.nombre}' creado")
                else:
                    print(f"✗ Categoría '{prod_data['categoria']}' no encontrada")
            else:
                print(f"✓ Producto '{producto.nombre}' ya existe")
        
        print("\n=== Seed completado exitosamente ===")
        print("\nCredenciales de prueba:")
        print("  - Admin: admin / Admin1234!")
        print("  - Cliente: cliente / cliente123")


if __name__ == "__main__":
    seed()
