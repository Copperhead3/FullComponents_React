import { useState } from "react";
import { Link } from "react-router-dom";
import { pedidosApi, usuariosApi } from "../../api";
import Estado from "../../components/Estado";
import useAsync from "../../hooks/useAsync";
import useProductos from "../../hooks/useProductos";
import { formatearPrecio } from "../../utils/format";
import { calcularMetricas, filtrarPedidosPorPeriodo, ventasPorDia } from "../../utils/adminMetrics";
import AdminIcon from "../../components/admin/AdminIcon";
import { VentasChart, EstadosChart, TopProductosChart } from "../../components/admin/AdminCharts";

const PERIODOS = [{ value: "7", label: "7 días" }, { value: "30", label: "30 días" }, { value: "90", label: "90 días" }, { value: "todos", label: "Histórico" }, { value: "personalizado", label: "Personalizado" }];
const fechaCorta = (valor) => valor ? new Date(valor).toLocaleDateString("es-CL") : "—";
const colores = { PENDIENTE: "warning", CONFIRMADO: "primary", EN_PREPARACION: "info", ENVIADO: "info", ENTREGADO: "success", CANCELADO: "secondary" };

function Indicador({ icono, etiqueta, valor, detalle, tono = "blue" }) {
  return <article className={`admin-kpi admin-kpi-${tono}`}>
    <div className="admin-kpi-heading"><span className="admin-kpi-icon"><AdminIcon name={icono} size={23} /></span><span className="admin-kpi-label">{etiqueta}</span></div>
    <strong className="admin-kpi-value">{valor}</strong>
    <span className="admin-kpi-caption">{detalle}</span>
  </article>;
}

export default function Resumen() {
  const prod = useProductos({ admin: true });
  const { datos, cargando, error, recargar } = useAsync(async () => {
    const [pedidos, clientes] = await Promise.all([pedidosApi.listar(), usuariosApi.listarClientes()]);
    return { pedidos, clientes };
  }, []);
  const [periodo, setPeriodo] = useState("30");
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");

  if (cargando || prod.cargando || error || prod.error) return <Estado cargando={cargando || prod.cargando} error={error || prod.error} onReintentar={() => { recargar(); prod.recargar(); }} />;
  const { pedidos, clientes } = datos;
  const filtrados = filtrarPedidosPorPeriodo(pedidos, periodo, desde, hasta);
  const m = calcularMetricas(filtrados, prod.productos, clientes);
  const graficoVentas = ventasPorDia(filtrados);
  const criticos = [...m.agotados, ...m.stockCritico].slice(0, 7);
  const recientes = [...filtrados].sort((a, b) => new Date(b.fecha) - new Date(a.fecha)).slice(0, 5);
  const filtroInvalido = periodo === "personalizado" && (!desde || !hasta || desde > hasta);

  return <div className="admin-dashboard">
    <div className="admin-section-heading"><div><span className="admin-overline">VISIÓN GENERAL DEL NEGOCIO</span><h1>Panel de control</h1><p>Indicadores calculados con los pedidos y el inventario registrados en los microservicios.</p></div><button className="btn btn-outline-primary admin-refresh" type="button" onClick={() => { recargar(); prod.recargar(); }}><AdminIcon name="refresh" size={17}/> Actualizar datos</button></div>
    <section className="admin-period-panel" aria-label="Período del reporte">
      <label className="admin-period-label" htmlFor="adminPeriodo"><AdminIcon name="calendar" size={18}/> Período de ventas y pedidos</label>
      <select id="adminPeriodo" className="form-select form-select-sm" value={periodo} onChange={(e) => setPeriodo(e.target.value)}>{PERIODOS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}</select>
      {periodo === "personalizado" && <><label className="visually-hidden" htmlFor="adminDesde">Desde</label><input id="adminDesde" type="date" className="form-control form-control-sm" value={desde} onChange={(e) => setDesde(e.target.value)}/><label className="visually-hidden" htmlFor="adminHasta">Hasta</label><input id="adminHasta" type="date" className="form-control form-control-sm" value={hasta} onChange={(e) => setHasta(e.target.value)}/></>}
      <small>El inventario y los clientes corresponden al estado actual.</small>
    </section>
    {filtroInvalido && <p className="alert alert-warning py-2">Selecciona un rango válido para consultar las ventas y los pedidos.</p>}
    <div className="admin-kpi-grid">
      <Indicador icono="trend" etiqueta="Pedidos confirmados (monto)" valor={formatearPrecio(m.ventas)} detalle="Estimación por estado · sin conciliación de pagos" tono="blue" />
      <Indicador icono="orders" etiqueta="Pedidos registrados" valor={m.pedidos} detalle={`${m.pendientes} pendientes en el período`} tono="purple" />
      <Indicador icono="bag" etiqueta="Ticket promedio" valor={formatearPrecio(m.ticketPromedio)} detalle="Sobre pedidos confirmados" tono="teal" />
      <Indicador icono="users" etiqueta="Clientes" valor={m.clientes} detalle="Cuentas registradas" tono="blue" />
      <Indicador icono="box" etiqueta="Productos publicados" valor={`${m.publicados} / ${m.productos}`} detalle={`${m.despublicados} despublicados`} tono="teal" />
      <Indicador icono="warning" etiqueta="Alertas de stock" valor={m.agotados.length + m.stockCritico.length} detalle={`${m.agotados.length} sin stock · ${m.stockCritico.length} bajo stock`} tono="orange" />
    </div>
    <div className="admin-report-grid">
      <section className="admin-report-card admin-report-wide"><div className="admin-card-heading"><div><h2>Ventas por día</h2><p>Monto de pedidos confirmados por fecha; no equivale a pagos conciliados</p></div><span className="admin-card-icon"><AdminIcon name="trend" /></span></div><VentasChart datos={graficoVentas}/></section>
      <section className="admin-report-card"><div className="admin-card-heading"><div><h2>Estados de pedidos</h2><p>Distribución del período seleccionado</p></div><span className="admin-card-icon"><AdminIcon name="orders" /></span></div><EstadosChart datos={m.estados}/></section>
      <section className="admin-report-card"><div className="admin-card-heading"><div><h2>Más vendidos</h2><p>Unidades vendidas por producto confirmado</p></div><span className="admin-card-icon"><AdminIcon name="bag" /></span></div><TopProductosChart datos={m.topProductos}/></section>
      <section className="admin-report-card"><div className="admin-card-heading"><div><h2>Inventario en riesgo</h2><p>Stock agotado o bajo el mínimo configurable</p></div><Link className="admin-action-link" to="/admin/productos">Gestionar productos →</Link></div>
        {criticos.length ? <div className="admin-risk-list">{criticos.map((p) => <div className="admin-risk-row" key={p.id}><div><strong>{p.nombre}</strong><small>{p.categoria}</small></div><span className={`admin-risk-pill ${p.stock <= 0 ? "critical" : "low"}`}>{p.stock <= 0 ? "Agotado" : `${p.stock} disponibles`}</span></div>)}</div> : <p className="admin-chart-empty">Todos los productos tienen stock por encima del umbral.</p>}
      </section>
    </div>
    <section className="admin-report-card mt-3"><div className="admin-card-heading"><div><h2>Últimos pedidos del período</h2><p>Consulta rápida de las operaciones comerciales</p></div><Link className="admin-action-link" to="/admin/pedidos">Ver pedidos →</Link></div>
      <div className="table-responsive"><table className="table admin-summary-table"><thead><tr><th>Pedido</th><th>Cliente</th><th>Fecha</th><th>Estado</th><th className="text-end">Importe</th></tr></thead><tbody>{recientes.map((p) => <tr key={p.id}><td className="fw-semibold">#{p.id}</td><td>Cliente #{p.idCliente}</td><td>{fechaCorta(p.fecha)}</td><td><span className={`badge text-bg-${colores[p.estado] ?? "secondary"}`}>{p.estado?.replaceAll("_", " ")}</span></td><td className="text-end fw-semibold">{formatearPrecio(p.total)}</td></tr>)}{!recientes.length && <tr><td colSpan="5" className="text-center text-muted py-4">No hay pedidos para el período seleccionado.</td></tr>}</tbody></table></div>
    </section>
  </div>;
}
