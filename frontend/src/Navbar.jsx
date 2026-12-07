import { Link } from "react-router-dom";
import { IconStore, IconUser, IconLogout } from "./Icons.jsx";

// COR03: barra superior compartida por el catálogo y la página de producto
export default function Navbar({ session, onLogout }) {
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
            <span className="avatar" aria-hidden="true">
              {session.user.email?.[0]?.toUpperCase()}
            </span>
            <span className="session-info">
              <span className="session-email">{session.user.email}</span>
              <span className={`badge ${session.user.role === "admin" ? "badge-admin" : ""}`}>
                {session.user.role}
              </span>
            </span>
            {onLogout && (
              <button className="btn btn-ghost" onClick={onLogout} title="Cerrar sesión">
                <IconLogout />
                <span className="hide-sm">Salir</span>
              </button>
            )}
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
