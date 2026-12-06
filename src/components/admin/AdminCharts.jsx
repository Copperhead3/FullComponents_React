import { formatearPrecio } from "../../utils/format";

const COLORS = ["#1575dc", "#15a888", "#f59e0b", "#8b5cf6", "#db4762", "#64748b"];
const short = (value) => Number(value).toLocaleString("es-CL", { notation: "compact", maximumFractionDigits: 1 });

export function VentasChart({ datos }) {
  const max = Math.max(1, ...datos.map((p) => p.monto));
  return !datos.length ? <p className="admin-chart-empty">Todavía no hay ventas registradas en este período.</p> : (
    <div className="admin-chart-bars" role="img" aria-label={`Ventas por día: ${datos.map((p) => `${p.dia}: ${formatearPrecio(p.monto)}`).join(", ")}`}>
      {datos.map((p) => <div key={p.dia} className="admin-chart-col">
        <div className="admin-chart-col-top">{short(p.monto)}</div>
        <div className="admin-chart-track"><div className="admin-chart-fill" style={{ height: `${Math.max(p.monto ? 5 : 0, p.monto / max * 100)}%` }} title={`${p.dia}: ${formatearPrecio(p.monto)}`} /></div>
        <small>{p.dia.slice(5)}</small>
      </div>)}
    </div>
  );
}

export function EstadosChart({ datos }) {
  const visibles = datos.filter((p) => p.cantidad > 0);
  const total = visibles.reduce((s, p) => s + p.cantidad, 0);
  if (!total) return <p className="admin-chart-empty">No hay pedidos para mostrar.</p>;
  let acumulado = 0;
  const gradiente = visibles.map((p) => {
    const i = datos.findIndex((x) => x.estado === p.estado);
    const inicio = acumulado; acumulado += p.cantidad / total * 100;
    return `${COLORS[i]} ${inicio}% ${acumulado}%`;
  }).join(", ");
  return <div className="admin-donut-layout">
    <div className="admin-donut" role="img" aria-label={`Pedidos por estado: ${visibles.map((p) => `${p.estado}: ${p.cantidad}`).join(", ")}`} style={{ background: `conic-gradient(${gradiente})` }}>
      <div className="admin-donut-hole"><strong>{total}</strong><small>pedidos</small></div>
    </div>
    <div className="admin-donut-legend">{datos.map((p, i) => <div key={p.estado} className="admin-donut-item"><span className="admin-legend-dot" style={{ background: COLORS[i] }} /><span>{p.estado.replaceAll("_", " ")}</span><strong>{p.cantidad}</strong></div>)}</div>
  </div>;
}

export function TopProductosChart({ datos }) {
  const max = Math.max(1, ...datos.map((p) => p.unidades));
  return !datos.length ? <p className="admin-chart-empty">Sin ventas confirmadas en este período.</p> : <div className="admin-top-products">
    {datos.map((p, i) => <div key={p.id} className="admin-top-row">
      <span className="admin-top-rank">{i + 1}</span><div className="admin-top-body"><div className="admin-top-info"><span title={p.nombre}>{p.nombre}</span><strong>{p.unidades} un.</strong></div><div className="admin-top-track"><div style={{ width: `${p.unidades / max * 100}%` }} /></div></div>
    </div>)}
  </div>;
}
