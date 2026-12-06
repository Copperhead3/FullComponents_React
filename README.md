# FullComponents Store — React + Vite + microservicios Spring Boot


## Inicio rápido en Windows

1. Extrae el ZIP en una carpeta **independiente** del backend. Conserva tus carpetas originales.
2. Inicia MySQL y los microservicios: Usuarios `8081`, Carrito `8082`, Producto `8083`, Inventario `8084`, Despacho `8085`, Pedidos `8086`, Pago `8087` y Gateway `8090`.
3. Abre esta carpeta en VS Code y en **Terminal → Nueva terminal** ejecuta:

```powershell
npm install
npm run check
npm run dev
```

4. Abre `http://localhost:5173`. Para producción local, comprueba con `npm run build`.

**Node.js**: usa la versión compatible con Vite 8 instalada en tu equipo (Node 22.12+ o una versión 20 compatible con Vite). Si tu instalación de npm está dañada o proviene de otro sistema operativo, elimina `node_modules` y vuelve a ejecutar `npm install` **en tu propio equipo**.

## Conexión real al backend

`.env`:

```ini
VITE_API_URL=http://localhost:8090
VITE_USE_MOCK=false
```


Rutas:
- Inicio `/`, catálogo `/catalogo`, ficha `/producto/:id`, carrito `/carrito`, checkout `/checkout`.
- Acceso `/login`, compras `/mis-pedidos`, selección `/ofertas`.
- Administración `/admin`, `/admin/productos`, `/admin/pedidos`, `/admin/usuarios`.

### Contratos comprobados frente al código Java entregado

| Operación | Ruta Gateway |
|---|---|
| Catálogo público | `GET /api/v1/productos/catalogo` |
| Productos administrativos | `GET /api/v1/productos` |
| Producto | `GET /api/v1/productos/buscar/{id}` |
| Crear / actualizar / eliminar producto | `POST /api/v1/productos/crear`, `PUT /api/v1/productos/modificar/{id}`, `DELETE /api/v1/productos/eliminar/{id}` |
| Publicar y despublicar | `PUT /api/v1/productos/publicar/{id}`, `PUT /api/v1/productos/despublicar/{id}` |
| Categorías y atributos | `GET /api/v1/categorias`, `GET /api/v1/categorias/{id}/atributos` |
| Stock | `GET /api/v1/inventario/stock`, `GET /api/v1/inventario/stock/producto/{id}` |
| Acceso / clientes | `POST /usuarios/api/auth/login`, `GET/POST /usuarios/api/clientes`, `PUT /usuarios/api/clientes/{id}` |
| Carrito | `POST /api/v1/carritos/cliente/{id}`, `POST/DELETE /api/v1/carritos/cliente/{id}/items` |
| Pedido | `POST/GET /api/v1/pedidos`, `GET /api/v1/pedidos/cliente/{id}` |


## Formato automático de formularios

Los campos de registro, checkout y edición de clientes aplican máscaras **mientras se escribe o pega**:

| Campo | Entrada admitida | Presentación |
|---|---|---|
| Celular chileno | `912345678`, `56912345678` o `+56 9 1234 5678` | `+56 9 1234 5678` |
| RUT | `123456785` o `12.345.678-5` | `12.345.678-5` |
| Correo | ` PERSONA@CORREO.CL ` | `persona@correo.cl` (al salir del campo) |
| Nombre y apellido | espacios repetidos | espacios normalizados (al salir) |
| Precio CLP en administración | `1234567` | `1.234.567` |
| Stock y garantía | solo dígitos | enteros sin letras ni símbolos |

Las máscaras se encuentran en `src/utils/mascaras.js` y las validaciones en `src/utils/validar.js`.
El RUT se verifica con su dígito verificador (módulo 11), y el teléfono exige un celular chileno completo. Las máscaras **no sustituyen** las validaciones Jakarta del backend. El RUT sigue enviándose al backend sin puntos, mediante `rutParaBackend`, y el precio se convierte a número antes de guardar el producto. No se capturan datos bancarios reales.

Pruebas adicionales: `src/tests/mascaras.spec.jsx`. Puedes ejecutar `npm run test:mascaras` sin abrir el navegador, o `npm test` para ejecutar la batería Jasmine/Karma en Chrome.

## Panel de administración mejorado (HU-004, HU-078, HU-113 a HU-118)

- Resumen ejecutivo con seis indicadores, ventas por día, distribución de estados, ranking de productos más vendidos y alertas de inventario.
- Filtros de períodos 7/30/90 días, histórico y rango de fechas personalizado. Los indicadores de clientes e inventario siempre representan el estado actual.
- Productos: ya no existe el botón ni la llamada DELETE del panel. **Despublicar** llama `PUT /api/v1/productos/despublicar/{id}` y **Publicar** llama `PUT /api/v1/productos/publicar/{id}`; la información permanece en MySQL.
- Puede despublicarse un producto aunque tenga stock positivo (por ejemplo, por pausa comercial), y se recomienda despublicarlo cuando esté agotado. Para volver a publicar desde el panel se exige stock disponible.
- Pedidos: todos los estados del enum pueden elegirse desde cualquier estado anterior, con aviso de confirmación, filtrado por cliente, estado y rango de fechas.
- **Importante:** para aceptar los cambios de estado sin orden en el servidor, despliega el proyecto complementario `ServicePedidos_admin_libre` incluido en la entrega. Si no lo haces, el backend original seguirá rechazando algunas transiciones.
- Cambiar manualmente el estado administrativo de un pedido no procesa un pago ni un reembolso, ni cambia el estado logístico de Despacho. Los importes del dashboard están estimados por estado del pedido, no constituyen conciliación de pasarela de pagos.
- `fechaCambioEstado` queda registrada en ServicePedidos al editar el estado; se muestra en el detalle del pedido.

Las demás funcionalidades del frontend v2, incluido el autocompletado de RUT y teléfonos, no se han sustituido.
