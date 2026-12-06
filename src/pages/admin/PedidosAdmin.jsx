import { useState } from "react";
import { pedidosApi, usuariosApi } from "../../api";
import Estado from "../../components/Estado";
import useAsync from "../../hooks/useAsync";
import { formatearPrecio } from "../../utils/format";
import { ESTADOS_PEDIDO } from "../../utils/adminMetrics";
import AdminIcon from "../../components/admin/AdminIcon";

const etiqueta = (s) => String(s ?? "").replaceAll("_", " ");
const COLOR = { PENDIENTE: "warning", CONFIRMADO: "primary", EN_PREPARACION: "info", ENVIADO: "info", ENTREGADO: "success", CANCELADO: "secondary" };

export default function PedidosAdmin() {
  const { datos, cargando, error, recargar } = useAsync(async () => {
    const [pedidos, clientes] = await Promise.all([pedidosApi.listar(), usuariosApi.listarClientes()]);
    return { pedidos, nombres: new Map(clientes.map((c) => [c.id, c.nombre])) };
  }, []);
  const [detalle, setDetalle] = useState(null);
  const [aviso, setAviso] = useState(null);
  const [actualizando, setActualizando] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");

  const cambiarEstado = async (id, estado) => {
    const pedido = datos?.pedidos.find(p => p.id === id);
    if (!pedido || pedido.estado === estado) return;
    const confirma = window.confirm(`Cambiar pedido #${id} de «${etiqueta(pedido.estado)}» a «${etiqueta(estado)}»? El cambio administrativo no procesa pagos ni despachos.`);
    if (!confirma) return;
    setActualizando(id);
    setAviso(null);
    try {
      const actualizado = await pedidosApi.cambiarEstado(id, estado);
      setAviso({ tipo: "success", texto: `Pedido #${id} actualizado a ${etiqueta(actualizado?.estado ?? estado)}.` });
      setDetalle(d => d && d.id === id ? { ...d, estado: actualizado?.estado ?? estado } : d);
    } catch (e) {
      setAviso({ tipo: "danger", texto: `No se pudo actualizar el pedido #${id}: ${e.message}. Si el backend aún valida el orden de estados, aplica el parche de ServicePedidos incluido en la documentación.` });
    } finally { setActualizando(null); recargar(); }
  };

  const nombre = (p) => datos?.nombres.get(p.idCliente) ?? `Cliente #${p.idCliente}`;
  const pedidos = (datos?.pedidos ?? []).filter(p => {
    const fecha = new Date(p.fecha);
    if (filtroEstado !== "TODOS" && p.estado !== filtroEstado) return false;
    if (busqueda && !(`${p.id} ${p.idCliente} ${nombre(p)}`.toLowerCase().includes(busqueda.toLowerCase()))) return false;
    if (desde && (!Number.isFinite(fecha.getTime()) || fecha < new Date(`${desde}T00:00:00`))) return false;
    if (hasta && (!Number.isFinite(fecha.getTime()) || fecha > new Date(`${hasta}T23:59:59.999`))) return false;
    return true;
  });
  const totales = datos?.pedidos.length ?? 0;
  const pendientes = datos?.pedidos.filter(p => p.estado === "PENDIENTE").length ?? 0;
  const entregados = datos?.pedidos.filter(p => p.estado === "ENTREGADO").length ?? 0;

  return <div className="admin-pedidos-page">
    <div className="admin-section-heading"><div><span className="admin-overline">OPERACIÓN Y LOGÍSTICA</span><h1>Gestión de pedidos</h1><p>Consulta las compras y asigna cualquiera de los estados disponibles, sin imponer un orden desde la interfaz.</p></div><button className="btn btn-outline-primary d-inline-flex gap-2 align-items-center" onClick={recargar}><AdminIcon name="refresh" size={17}/>Actualizar</button></div>
    <div className="admin-product-stat-grid">
      <div><span className="admin-pill-icon blue"><AdminIcon name="orders"/></span><span><strong>{totales}</strong><small>Total pedidos</small></span></div>
      <div><span className="admin-pill-icon amber"><AdminIcon name="clock"/></span><span><strong>{pendientes}</strong><small>Pendientes</small></span></div>
      <div><span className="admin-pill-icon green"><AdminIcon name="check"/></span><span><strong>{entregados}</strong><small>Entregados</small></span></div>
      <div><span className="admin-pill-icon blue"><AdminIcon name="filter"/></span><span><strong>{pedidos.length}</strong><small>Filtrados</small></span></div>
    </div>
    {aviso && <div className={`alert alert-${aviso.tipo} mt-3`} role="status">{aviso.texto}</div>}
    <Estado cargando={cargando} error={error} onReintentar={recargar}/>
    <section className="admin-report-card mt-3">
      <div className="admin-product-toolbar admin-orders-toolbar">
        <div className="admin-search-box"><AdminIcon name="filter" size={18}/><input type="search" aria-label="Buscar pedido o cliente" className="form-control" value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Buscar pedido, cliente o ID..."/></div>
        <label className="visually-hidden" htmlFor="adminFiltroEstado">Filtrar estado</label><select id="adminFiltroEstado" value={filtroEstado} className="form-select form-select-sm" onChange={e => setFiltroEstado(e.target.value)}><option value="TODOS">Todos los estados</option>{ESTADOS_PEDIDO.map(s => <option key={s} value={s}>{etiqueta(s)}</option>)}</select>
        <label className="visually-hidden" htmlFor="pedidosDesde">Desde</label><input id="pedidosDesde" type="date" aria-label="Fecha desde" className="form-control form-control-sm" value={desde} onChange={e => setDesde(e.target.value)}/>
        <label className="visually-hidden" htmlFor="pedidosHasta">Hasta</label><input id="pedidosHasta" type="date" aria-label="Fecha hasta" className="form-control form-control-sm" value={hasta} onChange={e => setHasta(e.target.value)}/>
        <button className="btn btn-sm btn-outline-secondary" onClick={() => { setBusqueda(""); setFiltroEstado("TODOS"); setDesde(""); setHasta(""); }}>Limpiar</button>
      </div>
      <div className="table-responsive"><table className="table admin-summary-table align-middle">
        <thead><tr><th>Pedido</th><th>Fecha</th><th>Cliente</th><th>Total</th><th>Estado actual</th><th>Cambiar estado</th><th></th></tr></thead>
        <tbody>{pedidos.map(p => <tr key={p.id}>
          <td className="fw-bold">#{p.id}</td><td className="text-nowrap">{p.fecha ? new Date(p.fecha).toLocaleString("es-CL") : "—"}</td><td>{nombre(p)}</td><td className="fw-semibold">{formatearPrecio(p.total)}</td>
          <td><span className={`badge text-bg-${COLOR[p.estado] ?? "secondary"}`}>{etiqueta(p.estado)}</span></td>
          <td><select className="form-select form-select-sm admin-order-select" aria-label={`Cambiar estado de pedido ${p.id}`} value={p.estado} disabled={actualizando === p.id} onChange={e => cambiarEstado(p.id, e.target.value)}>{ESTADOS_PEDIDO.map(s => <option key={s} value={s}>{etiqueta(s)}</option>)}</select></td>
          <td><button className="btn btn-sm btn-outline-primary" onClick={() => setDetalle(p)}>Ver detalle</button></td>
        </tr>)}{!pedidos.length && !cargando && <tr><td colSpan={7} className="text-center text-muted py-4">No hay pedidos que coincidan con los filtros.</td></tr>}</tbody>
      </table></div>
      <p className="admin-table-note"><AdminIcon name="clock" size={16}/> El selector incluye todos los estados. El servidor debe aceptar cambios administrativos libres; esto no equivale a ejecutar automáticamente un reembolso, cobro o envío.</p>
    </section>
    {detalle && <section className="admin-report-card mt-3" aria-label={`Detalle pedido ${detalle.id}`}><div className="admin-card-heading"><h2>Pedido #{detalle.id}</h2><button className="btn-close" aria-label="Cerrar" onClick={() => setDetalle(null)}/></div>
      <p className="mb-1"><strong>Cliente:</strong> {nombre(detalle)}</p>
      <p className="mb-2"><strong>Estado:</strong> {etiqueta(detalle.estado)} · <strong>Pago N°</strong> {detalle.idPago ?? "—"} · <strong>Despacho N°</strong> {detalle.idDespacho ?? "—"}</p>
      {detalle.fechaCambioEstado && <p className="small text-muted">Último cambio de estado: {new Date(detalle.fechaCambioEstado).toLocaleString("es-CL")}</p>}
      <ul className="mb-3">{detalle.detalles.map((i, index) => <li key={`${i.idProducto}-${index}`}>{i.cantidad} × {i.nombre} — {formatearPrecio(i.subtotal)}</li>)}</ul>
      <p className="mb-0">Subtotal {formatearPrecio(detalle.subtotal)} + despacho {formatearPrecio(detalle.costoDespacho)} = <strong>{formatearPrecio(detalle.total)}</strong></p>
    </section>}
  </div>;
}
