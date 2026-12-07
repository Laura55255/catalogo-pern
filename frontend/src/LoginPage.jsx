import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./App.css";
import { saveSession, getSession, clearSession } from "./auth.js";
import Navbar from "./Navbar.jsx";
import PasswordField from "./PasswordField.jsx";
import { IconArrowLeft, IconLock } from "./Icons.jsx";

const API_URL = import.meta.env.VITE_API_URL;

// COR04: inicio de sesión con el mismo diseño del catálogo y mensajes de error claros
export default function LoginPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState(getSession());
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  const handleChange = (e) => {
    setError(null);
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const logout = () => {
    clearSession();
    setSession(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!form.email.trim() || !form.password) {
      return setError("Escribe tu correo y tu contraseña.");
    }

    setSending(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email.trim(), password: form.password }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 400) return setError("Escribe un correo válido y tu contraseña.");
      if (res.status === 401) return setError("Correo o contraseña incorrectos.");
      if (!res.ok) return setError("El servidor tuvo un problema. Intenta de nuevo en un momento.");

      saveSession(json.token, json.user);
      navigate("/");
    } catch {
      setError("No se pudo conectar con el servidor. Revisa tu conexión o que la API esté encendida.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <Navbar session={session} onLogout={logout} />
      <main className="container auth-page">
        <Link className="back-link" to="/">
          <IconArrowLeft /> Volver al catálogo
        </Link>

        <section className="auth-card">
          <div className="auth-head">
            <span className="panel-icon"><IconLock /></span>
            <div>
              <h1>Iniciar sesión</h1>
              <p>Entra con tu cuenta para ver tus opciones.</p>
            </div>
          </div>

          {session ? (
            <div className="auth-done">
              <p className="alert alert-ok">
                Ya iniciaste sesión como <strong>{session.user.email}</strong> ({session.user.role}).
              </p>
              <div className="auth-actions">
                <Link className="btn btn-primary" to="/">Ir al catálogo</Link>
                <button type="button" className="btn btn-light" onClick={logout}>Cerrar sesión</button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="auth-form" noValidate>
              <label>
                Correo
                <input
                  name="email"
                  type="email"
                  placeholder="tucorreo@ejemplo.com"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="username"
                />
              </label>
              <PasswordField
                label="Contraseña"
                name="password"
                placeholder="Tu contraseña"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
              />
              {error && <p className="alert alert-error" role="alert">{error}</p>}
              <button type="submit" className="btn btn-primary btn-block" disabled={sending}>
                {sending ? "Entrando..." : "Entrar"}
              </button>
              <p className="auth-note">
                ¿No tienes cuenta? Las cuentas nuevas las crea un administrador.
                Mientras tanto puedes <Link to="/">ver el catálogo</Link> sin iniciar sesión.
              </p>
            </form>
          )}
        </section>
      </main>
      <footer className="footer">Catálogo PERN</footer>
    </>
  );
}
