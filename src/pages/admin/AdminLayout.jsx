import { NavLink, Route, Routes, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import AdminIcon from "../../components/admin/AdminIcon";
import Resumen from "./Resumen";
import ProductosAdmin from "./ProductosAdmin";
import PedidosAdmin from "./PedidosAdmin";
import UsuariosAdmin from "./UsuariosAdmin";

const enlaces = [
  { ruta: "/admin", titulo: "Resumen ejecutivo", icono: "dashboard", fin: true },
  { ruta: "/admin/productos", titulo: "Productos", icono: "box" },
  { ruta: "/admin/pedidos", titulo: "Pedidos", icono: "orders" },
  { ruta: "/admin/usuarios", titulo: "Clientes", icono: "users" },
];

export default function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  return <div className="admin-shell">
    <aside className="admin-sidebar" aria-label="Navegación administrativa">
      <div className="admin-sidebar-head"><span className="admin-sidebar-logo"><AdminIcon name="dashboard" size={22}/></span><div><strong>FullComponents</strong><small>Centro de administración</small></div></div>
      <div className="admin-sidebar-label">MENÚ PRINCIPAL</div>
      <nav className="admin-sidebar-links">{enlaces.map((item) => <NavLink key={item.ruta} end={item.fin} to={item.ruta} className={({ isActive }) => `admin-sidebar-link ${isActive ? "active" : ""}`}><AdminIcon name={item.icono} size={19}/><span>{item.titulo}</span></NavLink>)}</nav>
      <div className="admin-sidebar-bottom"><button type="button" className="admin-sidebar-link admin-sidebar-logout" onClick={() => { logout(); navigate("/"); }}><AdminIcon name="logout" size={19}/> Cerrar sesión</button></div>
    </aside>
    <main className="admin-main"><Routes><Route index element={<Resumen/>}/><Route path="productos" element={<ProductosAdmin/>}/><Route path="pedidos" element={<PedidosAdmin/>}/><Route path="usuarios" element={<UsuariosAdmin/>}/></Routes></main>
  </div>;
}
