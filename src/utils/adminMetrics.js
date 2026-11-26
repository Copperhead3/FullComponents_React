/** Métricas derivadas de pedidos, productos y clientes del backend; sin cifras de ejemplo. */
export const ESTADOS_PEDIDO = ["PENDIENTE", "CONFIRMADO", "EN_PREPARACION", "ENVIADO", "ENTREGADO", "CANCELADO"];
export const ESTADOS_PAGADOS = new Set(["CONFIRMADO", "EN_PREPARACION", "ENVIADO", "ENTREGADO"]);

export function filtrarPedidosPorPeriodo(pedidos = [], periodo = "30", desde = "", hasta = "", ahora = new Date()) {
  if (periodo === "todos") return pedidos;
  let inicio;
  let fin = new Date(ahora);
  if (periodo === "personalizado") {
    if (!desde || !hasta) return [];
    inicio = new Date(`${desde}T00:00:00`);
    fin = new Date(`${hasta}T23:59:59.999`);
    if (inicio > fin) return [];
  } else {
    const dias = Number(periodo);
    if (!Number.isFinite(dias) || dias <= 0) return pedidos;
    inicio = new Date(ahora);
    inicio.setHours(0, 0, 0, 0);
    inicio.setDate(inicio.getDate() - dias + 1);
  }
  return pedidos.filter((p) => {
    const fecha = new Date(p.fecha);
    return Number.isFinite(fecha.getTime()) && fecha >= inicio && fecha <= fin;
  });
}

export function calcularMetricas(pedidos = [], productos = [], clientes = []) {
  const ventasValidas = pedidos.filter((p) => ESTADOS_PAGADOS.has(p.estado));
  const ventas = ventasValidas.reduce((total, p) => total + (Number(p.total) || 0), 0);
  const unidadesVendidas = new Map();
  ventasValidas.forEach((pedido) => (pedido.detalles ?? []).forEach((detalle) => {
    const id = String(detalle.idProducto ?? detalle.nombre);
    const actual = unidadesVendidas.get(id) ?? { id, nombre: detalle.nombre || `Producto #${id}`, unidades: 0, ingresos: 0 };
    actual.unidades += Number(detalle.cantidad) || 0;
    actual.ingresos += Number(detalle.subtotal) || 0;
    unidadesVendidas.set(id, actual);
  }));
  const estados = ESTADOS_PEDIDO.map((estado) => ({ estado, cantidad: pedidos.filter((p) => p.estado === estado).length }));
  const activos = productos.filter((p) => p.estado === "PUBLICADO");
  const agotados = productos.filter((p) => Number(p.stock) <= 0);
  const stockCritico = productos.filter((p) => Number(p.stock) > 0 && Number(p.stock) <= Math.max(2, Number(p.stockMinimo) || 0));
  const totalStock = productos.reduce((total, p) => total + (Number(p.stockFisico ?? p.stock) || 0), 0);
  return {
    ventas, pedidos: pedidos.length, clientes: clientes.length, productos: productos.length,
    ticketPromedio: ventasValidas.length ? ventas / ventasValidas.length : 0,
    pendientes: pedidos.filter((p) => p.estado === "PENDIENTE").length,
    publicados: activos.length,
    despublicados: productos.filter((p) => p.estado === "DESPUBLICADO").length,
    agotados, stockCritico, totalStock, estados,
    topProductos: [...unidadesVendidas.values()].sort((a, b) => b.unidades - a.unidades).slice(0, 6),
  };
}

export function ventasPorDia(pedidos = [], limite = 12) {
  const dias = new Map();
  pedidos.filter((p) => ESTADOS_PAGADOS.has(p.estado)).forEach((p) => {
    const fecha = new Date(p.fecha);
    if (!Number.isFinite(fecha.getTime())) return;
    const clave = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;
    dias.set(clave, (dias.get(clave) ?? 0) + (Number(p.total) || 0));
  });
  return [...dias.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(-limite).map(([dia, monto]) => ({ dia, monto }));
}
