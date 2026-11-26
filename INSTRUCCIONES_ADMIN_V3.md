# Actualización de administración — FullComponents React

Basada en las historias de usuario: **HU-004** (Despublicar producto), **HU-078** (Estado del pedido), **HU-079** (Filtrar pedidos), **HU-113** (Panel general), **HU-114** (Ventas), **HU-115** (Inventario), **HU-116** (Pedidos), **HU-117** (Productos más vendidos) y **HU-118** (Filtros por períodos).

## Instalación

1. Extrae `FullComponentsReact_AdminV3.zip`.
2. En la carpeta `full-components-react`, ejecuta `npm install` y `npm run dev`.
3. Con `.env` en `VITE_USE_MOCK=true`, podrás evaluar interfaz sin levantar servidores.
4. Para MySQL real configura `VITE_USE_MOCK=false` y levanta GatewaySpring (`8090`) con los microservicios.
5. Si quieres **cualquier transición administrativa** de estados sin validación secuencial, extrae y ejecuta el proyecto complementario `ServicePedidos_admin_libre.zip` en `8086` reemplazando el ServicePedidos anterior. El Gateway sigue igual.

## Contratos REST empleados

- `GET /api/v1/productos`: listado administrativo, incluye no publicados.
- `GET /api/v1/productos/catalogo`: catálogo público, solo publicados.
- `PUT /api/v1/productos/despublicar/{id}`: cambia a `DESPUBLICADO`, no borra.
- `PUT /api/v1/productos/publicar/{id}`: cambia a `PUBLICADO`.
- `GET /api/v1/pedidos`: listado.
- `PUT /api/v1/pedidos/{id}/estado`: cambio de estado, requiere actualización de ServicePedidos incluida.

## Interpretación de las métricas

Los gráficos se calculan desde los pedidos y productos registrados, sin cifras simuladas en modo backend. La cifra de ventas es un **monto estimado de pedidos en estados confirmados**, no el dinero efectivamente conciliado con Pago. La gráfica se agrupa por fecha de creación del pedido, no por fecha de pago. Cambios de estado hechos por el administrador pueden alterar esta estimación.

El stock agotado no despublica el producto por sí solo: la despublicación queda a decisión del administrador para evitar ocultar productos por accidente. La reactivación se bloquea en el panel si el stock disponible es 0.

## Limitaciones del backend actual

El modelo Producto no ofrece campo para guardar un motivo específico de despublicación. La UI permite despublicar por cualquier motivo, pero **no persiste el motivo**. El modelo Pedido registra la fecha del último cambio, pero no un historial completo de transiciones ni el administrador que lo hizo. Esto requeriría nuevos modelos/endpoints para cumplir esos aspectos de auditoría de forma íntegra.
