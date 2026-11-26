import { calcularMetricas, filtrarPedidosPorPeriodo, ventasPorDia, ESTADOS_PEDIDO } from "../utils/adminMetrics";

describe("Métricas del panel administrativo", () => {
  const pedidos = [
    { id: 1, estado: "CONFIRMADO", fecha: "2026-11-10T12:00:00", total: 150000, detalles: [{ idProducto: 5, nombre: "GPU", cantidad: 2, subtotal: 120000 }] },
    { id: 2, estado: "CANCELADO", fecha: "2026-11-11T12:00:00", total: 50000, detalles: [{ idProducto: 5, nombre: "GPU", cantidad: 1, subtotal: 50000 }] },
    { id: 3, estado: "PENDIENTE", fecha: "2026-10-01T12:00:00", total: 1000, detalles: [] },
  ];
  const productos = [
    { id: 5, stock: 0, stockFisico: 0, stockMinimo: 2, estado: "DESPUBLICADO" },
    { id: 6, stock: 1, stockFisico: 1, stockMinimo: 2, estado: "PUBLICADO" },
    { id: 7, stock: 10, stockFisico: 10, stockMinimo: 2, estado: "PUBLICADO" },
  ];
  it("calcula indicadores sin incluir pedidos cancelados ni pendientes en el monto estimado", () => {
    const m = calcularMetricas(pedidos, productos, [{id: 1}]);
    expect(m.ventas).toBe(150000);
    expect(m.ticketPromedio).toBe(150000);
    expect(m.agotados.length).toBe(1);
    expect(m.stockCritico.length).toBe(1);
    expect(m.despublicados).toBe(1);
    expect(m.topProductos[0].unidades).toBe(2);
  });
  it("incluye los seis estados que admite EstadoPedido en el backend", () => {
    expect(ESTADOS_PEDIDO).toEqual(["PENDIENTE", "CONFIRMADO", "EN_PREPARACION", "ENVIADO", "ENTREGADO", "CANCELADO"]);
  });
  it("filtra fechas sin eliminar pedidos históricos", () => {
    const lista = filtrarPedidosPorPeriodo(pedidos, "7", "", "", new Date("2026-11-12T18:00:00"));
    expect(lista.map(p => p.id)).toEqual([1, 2]);
  });
  it("agrupa ventas confirmadas por fecha", () => {
    const puntos = ventasPorDia(pedidos);
    expect(puntos.length).toBe(1);
    expect(puntos[0].monto).toBe(150000);
  });
});
