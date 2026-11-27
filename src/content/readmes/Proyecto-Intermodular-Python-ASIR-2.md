# Calima Delivery - Gestión de Pedidos en Consola

## 1. Descripción del programa

Calima Delivery es un programa de consola desarrollado en Python para gestionar el flujo de pedidos de una empresa de reparto a domicilio. Ofrece una interfaz dual: un "Modo Cliente" para consultar el catálogo, gestionar un carrito de compras y realizar pedidos, y un "Modo Empresa" para hacer avanzar los pedidos por sus distintos estados y analizar estadísticas de ventas. Todos los datos se gestionan de forma volátil en la memoria del programa.

**Integrantes del grupo:**

- Adrián Piqueras Roldán (Piky)
- Germán Diez Beltrán
- Álvaro González Jabón

## 2. Requisitos del sistema

- **Python 3** (Se recomienda versión 3.8 o superior).
- No se requieren bibliotecas ni dependencias externas; el proyecto utiliza exclusivamente la biblioteca estándar de Python.

## 3. Instrucciones de ejecución

Para ejecutar la aplicación, abre una terminal o línea de comandos, navega hasta la carpeta del proyecto y ejecuta el siguiente comando:

```bash
python main.py
```

### Opciones de los menús

Al iniciar, el programa muestra un Menú Principal donde eliges tu rol.

**Modo Cliente:**

1. **Ver catálogo de productos:** Muestra la oferta, permitiendo ver todo o filtrar por categoría/restaurante.
2. **Añadir producto al carrito:** Añade unidades de un producto disponible mediante su ID.
3. **Quitar producto del carrito:** Permite restar unidades o eliminar completamente un producto de tu compra actual.
4. **Ver carrito:** Muestra el desglose, subtotal, cálculo de gastos de envío y total.
5. **Confirmar pedido:** Solicita los datos de envío, crea el pedido y vacía el carrito.
6. **Ver mis pedidos:** Busca el historial de pedidos de un cliente por su nombre.
7. **Volver al menú principal:** Regresa a la selección de roles conservando el carrito.

**Modo Empresa:**

1. **Listar pedidos:** Muestra todos los pedidos del sistema, con opción de filtrar por un estado específico.
2. **Ver detalle de un pedido:** Muestra el desglose de productos y la información de un pedido buscando por su ID.
3. **Cambiar el estado de un pedido:** Permite avanzar un pedido al siguiente paso lógico (recibido -> en_preparacion -> en_reparto -> entregado) o cancelarlo si acaba de ser recibido.
4. **Ver estadísticas:** Muestra el número de pedidos por estado, los ingresos totales, el ticket medio y el producto más vendido.
5. **Volver al menú principal:** Regresa a la selección de roles.

## 4. Estructura de ficheros y responsabilidades

```
IntermodularDaniPY/
├── main.py            # Punto de entrada y menú principal
├── datos.py           # Constantes, catálogo y pedidos de partida
├── validaciones.py    # Funciones de entrada por teclado (texto, entero, opción)
├── cliente.py         # Modo Cliente: catálogo, carrito, pedidos
├── empresa.py         # Modo Empresa: estados y estadísticas
└── README.md
```

- `main.py`: menú principal, elige rol y pasa los datos a los módulos.
- `datos.py`: **datos de partida**: catálogo, pedidos precargados, categorías, estados y costes de envío.
- `validaciones.py`: pide datos por teclado sin que el programa falle ante entradas incorrectas.
- `cliente.py`: lógica del comprador (catálogo, carrito, totales, confirmación de pedido).
- `empresa.py`: transiciones de estado de pedidos y métricas.

## 5. Supuestos adoptados y limitaciones conocidas

- **Persistencia:** Al estar diseñado para trabajar exclusivamente en memoria (como indica la rúbrica), cualquier pedido nuevo, cambio de estado o modificación se perderá irremediablemente al cerrar el programa.
- **Carrito compartido:** El carrito está ligado a la sesión de ejecución activa del programa, no a un cliente específico.
- **Avance de estados:** Se asume un flujo "feliz" y estrictamente lineal de los pedidos. Una vez un pedido avanza de "recibido" a "en_preparacion", el negocio asume un coste y por tanto ya no se permite su cancelación.
- **Sensibilidad a mayúsculas:** Las búsquedas de ID de productos y pedidos están adaptadas para no ser sensibles a mayúsculas/minúsculas, mejorando la experiencia de usuario en consola.
