import { Link, NavLink, useNavigate } from "react-router-dom";
import { clearSession } from "./auth.js";
import { IconStore, IconUser, IconLogout, IconUserPlus } from "./Icons.jsx";

// COR03: barra superior compartida por todas las pantallas
// COR04: enlace "Usuarios" solo para admin y "Salir" disponible en cualquier página
export default function Navbar({ session, onLogout }) {
  const navigate = useNavigate();
  const admin = session?.user?.role === "admin";

  // Si la página no trae su propio cierre de sesión, se borra la sesión
  // y se regresa al catálogo como visitante.
  const logout = () => {
    if (onLogout) return onLogout();
    clearSession();
    navigate("/", { replace: true });
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark"><IconStore /></span>
          <span>
            <strong>Catálogo</strong>
            <small>Tienda PERN</small>
          </span>
        </Link>

        {session ? (
          <div className="session">
            {admin && (
              <NavLink to="/register" className="btn btn-light nav-users" title="Registrar usuarios">
                <IconUserPlus />
                <span className="hide-sm">Usuarios</span>
              </NavLink>
            )}
            <span className="avatar" aria-hidden="true">
              {session.user.email?.[0]?.toUpperCase()}
            </span>
            <span className="session-info">
              <span className="session-email">{session.user.email}</span>
              <span className={`badge ${admin ? "badge-admin" : ""}`}>
                {session.user.role}
              </span>
            </span>
            <button className="btn btn-ghost" onClick={logout} title="Cerrar sesión">
              <IconLogout />
              <span className="hide-sm">Salir</span>
            </button>
          </div>
        ) : (
          <Link className="btn btn-primary" to="/login">
            <IconUser /> Iniciar sesión
          </Link>
        )}
      </div>
    </nav>
  );
}
