"""Test de conexión a PostgreSQL."""
import psycopg2

try:
    # Probá con tu usuario y contraseña reales
    conn = psycopg2.connect(
        host="localhost",
        database="foodstore",
        user="postgres",  # Cambiá si usás otro usuario
        password="postgres"  # Cambiá por tu contraseña real
    )
    print("✓ Conexión exitosa a PostgreSQL")
    conn.close()
except Exception as e:
    print(f"✗ Error de conexión: {e}")
