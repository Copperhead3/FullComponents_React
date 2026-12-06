import { useState } from "react";
import { productosApi } from "../../api";
import Estado from "../../components/Estado";
import ProductoForm from "../../components/ProductoForm";
import useCategorias from "../../hooks/useCategorias";
import useProductos from "../../hooks/useProductos";
import { formatearPrecio } from "../../utils/format";
import AdminIcon from "../../components/admin/AdminIcon";

const COLOR = { PUBLICADO: "success", BORRADOR: "secondary", DESPUBLICADO: "warning" };

export default function ProductosAdmin() {
  const { productos, cargando, error, recargar } = useProductos({ admin: true });
  const { categorias } = useCategorias();
  const [editando, setEditando] = useState(null);
  const [aviso, setAviso] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");
  const [operando, setOperando] = useState(null);

  const ejecutar = async (accion, ok) => {
    try { await accion(); setAviso({ tipo: "success", texto: ok }); setEditando(null); recargar(); }
    catch (e) { setAviso({ tipo: "danger", texto: e.message }); }
  };

  const guardar = (datos) => editando?.id
    ? ejecutar(() => productosApi.actualizar(editando.id, datos), "Producto actualizado.")
    : ejecutar(() => productosApi.crear(datos), "Producto creado.");

  const cambiarVisibilidad = async (p) => {
    const publicar = p.estado !== "PUBLICADO";
    if (publicar && p.stock <= 0) {
      setAviso({ tipo: "warning", texto: "Primero registra stock disponible antes de publicar el producto." });
      return;
    }
    const accion = publicar ? "publicar" : "despublicar";
    const avisoStock = p.stock <= 0 ? " (stock agotado)" : "";
    if (!window.confirm(`¿Deseas ${accion} «${p.nombre}»${avisoStock}? El producto permanecerá en la base de datos.`)) return;
    setOperando(p.id);
    try {
      await productosApi.cambiarPublicacion(p.id, publicar);
      setAviso({ tipo: "success", texto: publicar
        ? `«${p.nombre}» volvió al catálogo público.`
        : `«${p.nombre}» fue despublicado sin eliminar su registro.` });
      recargar();
    } catch (e) {
      setAviso({ tipo: "danger", texto: e.message });
    } finally { setOperando(null); }
  };

  const lista = productos.filter((p) => {
    const texto = `${p.nombre} ${p.marca} ${p.categoria}`.toLowerCase();
    return texto.includes(busqueda.toLowerCase()) && (filtroEstado === "TODOS" || p.estado === filtroEstado);
  });
  const publicados = productos.filter(p => p.estado === "PUBLICADO").length;
  const despublicados = productos.filter(p => p.estado === "DESPUBLICADO").length;
  const agotados = productos.filter(p => p.stock <= 0).length;

  return <div className="admin-productos-page">
    <div className="admin-section-heading"><div><span className="admin-overline">GESTIÓN DE CATÁLOGO</span><h1>Productos</h1><p>Edita productos y controla su visibilidad, conservando su historial.</p></div><button className="btn btn-primary d-inline-flex align-items-center gap-2" onClick={() => setEditando({})}><AdminIcon name="box" size={18}/> Nuevo producto</button></div>
    <div className="admin-product-stat-grid">
      <div><span className="admin-pill-icon blue"><AdminIcon name="box"/></span><span><strong>{productos.length}</strong><small>Productos totales</small></span></div>
      <div><span className="admin-pill-icon green"><AdminIcon name="check"/></span><span><strong>{publicados}</strong><small>Publicados</small></span></div>
      <div><span className="admin-pill-icon amber"><AdminIcon name="eyeOff"/></span><span><strong>{despublicados}</strong><small>Despublicados</small></span></div>
      <div><span className="admin-pill-icon red"><AdminIcon name="warning"/></span><span><strong>{agotados}</strong><small>Sin stock</small></span></div>
    </div>
    {aviso && <div className={`alert alert-${aviso.tipo} mt-3`} role="status">{aviso.texto}</div>}
    <Estado cargando={cargando} error={error} onReintentar={recargar}/>
    {editando && <div className="admin-report-card mb-4"><div className="admin-card-heading"><h2>{editando.id ? `Editar producto #${editando.id}` : "Crear producto"}</h2></div><ProductoForm key={editando.id ?? "nuevo"} inicial={editando} categorias={categorias} onGuardar={guardar} onCancelar={() => setEditando(null)} /></div>}
    <section className="admin-report-card">
      <div className="admin-product-toolbar">
        <div className="admin-search-box"><AdminIcon name="filter" size={18}/><input className="form-control" type="search" placeholder="Buscar por nombre, marca o categoría..." aria-label="Buscar productos" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} /></div>
        <div className="d-flex align-items-center gap-2"><label htmlFor="filtroPublicacion" className="text-muted small text-nowrap">Estado</label><select id="filtroPublicacion" className="form-select form-select-sm" value={filtroEstado} onChange={e => setFiltroEstado(e.target.value)}><option value="TODOS">Todos</option><option value="PUBLICADO">Publicados</option><option value="BORRADOR">Borradores</option><option value="DESPUBLICADO">Despublicados</option></select></div>
      </div>
      <div className="table-responsive"><table className="table admin-summary-table align-middle">
        <thead><tr><th>ID</th><th>Producto</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Publicación</th><th className="text-end">Acciones</th></tr></thead>
        <tbody>{lista.map((p) => <tr key={p.id}>
          <td className="text-muted">#{p.id}</td><td><strong>{p.nombre}</strong><div className="small text-muted">{p.marca} · {p.modelo}</div></td><td>{p.categoria}</td><td className="fw-semibold">{formatearPrecio(p.precio)}</td>
          <td>{p.stock <= 0 ? <span className="badge text-bg-danger">Agotado</span> : p.stock <= Math.max(2, Number(p.stockMinimo) || 0) ? <span className="badge text-bg-warning">{p.stock} · bajo</span> : <span className="admin-stock-ok">{p.stock} disp.</span>}</td>
          <td><span className={`badge text-bg-${COLOR[p.estado] ?? "secondary"}`}>{p.estado}</span></td>
          <td className="text-end"><div className="d-flex justify-content-end flex-wrap gap-2"><button className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1" onClick={() => setEditando(p)}><AdminIcon name="edit" size={15}/> Editar</button><button className={`btn btn-sm btn-outline-${p.estado === "PUBLICADO" ? "warning" : "success"} d-inline-flex align-items-center gap-1`} disabled={operando === p.id} onClick={() => cambiarVisibilidad(p)}><AdminIcon name={p.estado === "PUBLICADO" ? "eyeOff" : "eye"} size={15}/>{operando === p.id ? "Guardando..." : p.estado === "PUBLICADO" ? "Despublicar" : "Publicar"}</button></div></td>
        </tr>)}{lista.length === 0 && <tr><td colSpan={7} className="text-center text-muted py-4">No se encontraron productos.</td></tr>}</tbody>
      </table></div>
      <p className="admin-table-note"><AdminIcon name="eyeOff" size={16}/> Despublicar oculta un producto del catálogo, pero mantiene su registro y las referencias históricas. No existe acción de eliminación en este panel.</p>
    </section>
  </div>;
}
