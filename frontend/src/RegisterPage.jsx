import { useState } from "react";
import { Link } from "react-router-dom";
import "./App.css";
import { authHeaders, getSession, clearSession } from "./auth.js";
import Navbar from "./Navbar.jsx";
import PasswordField from "./PasswordField.jsx";
import { IconArrowLeft, IconUserPlus, IconLock, IconCheck } from "./Icons.jsx";

const API_URL = import.meta.env.VITE_API_URL;
const EMPTY = { email: "", password: "", confirm: "", role: "visitor" };
const ROLES = [
  { value: "visitor", title: "Visitante", text: "Solo puede ver el catálogo." },
  { value: "admin", title: "Administrador", text: "Puede crear, editar y eliminar productos y registrar usuarios." },
];
const roleName = (r) => (r === "admin" ? "Administrador" : "Visitante");

// Convierte la respuesta 400 del backend (Zod) en mensajes claros en español
const mensajes400 = (json) => {
  if (/registrad/i.test(json.error ?? "")) return ["Ese correo ya está registrado. Usa otro."];
  if (!json.details?.length) return [json.error ?? "Revisa los datos del formulario."];
  return json.details.map((d) => {
    if (d.campo === "email") return "Escribe un correo válido, por ejemplo nombre@ejemplo.com.";
    if (d.campo === "password") return d.mensaje ?? "La contraseña debe tener al menos 8 caracteres.";
    if (d.campo === "role") return "Elige un rol válido: visitante o administrador.";
    return d.mensaje;
  });
};

// COR04: pantalla de registro conectada a POST /api/auth/register.
// El backend (COR02) solo permite registrar a un administrador con sesión,
// así que esta pantalla es el panel de alta de usuarios del admin.
export default function RegisterPage() {
  const [session, setSession] = useState(getSession());
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState([]);
  const [created, setCreated] = useState([]); // usuarios creados en esta visita
  const [sending, setSending] = useState(false);
  const admin = session?.user?.role === "admin";

  const lastCreated = created[0];
  const [showOk, setShowOk] = useState(false);

  const handleChange = (e) => {
    setErrors([]);
    setShowOk(false);
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const expireSession = () => {
    clearSession();
    setSession(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);

    // Validación en el navegador (el servidor vuelve a validar)
    const local = [];
    if (!form.email.trim()) local.push("Escribe el correo del nuevo usuario.");
    if (form.password.length < 8) local.push("La contraseña debe tener al menos 8 caracteres.");
    if (form.password !== form.confirm) local.push("Las contraseñas no coinciden.");
    if (local.length) return setErrors(local);

    setSending(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ email: form.email.trim(), password: form.password, role: form.role }),
      });
      const json = await res.json().catch(() => ({}));

      if (res.status === 201) {
        setCreated((prev) => [json.data, ...prev]);
        setForm(EMPTY);
        setShowOk(true);
        return;
      }
      if (res.status === 400) return setErrors(mensajes400(json));
      if (res.status === 409) return setErrors(["Ese correo ya está registrado. Usa otro."]);
      if (res.status === 401) {
        expireSession();
        return;
      }
      if (res.status === 403) return setErrors(["Solo un administrador puede registrar usuarios."]);
      setErrors(["El servidor tuvo un problema. Intenta de nuevo en un momento."]);
    } catch {
      setErrors(["No se pudo conectar con el servidor. Revisa tu conexión o que la API esté encendida."]);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <Navbar session={session} onLogout={expireSession} />
      <main className="container auth-page">
        <Link className="back-link" to="/">
          <IconArrowLeft /> Volver al catálogo
        </Link>

        {!admin ? (
          <section className="auth-card">
            <div className="auth-head">
              <span className="panel-icon"><IconLock /></span>
              <div>
                <h1>Registro de usuarios</h1>
                <p>Esta sección es solo para administradores.</p>
              </div>
            </div>
            <p className="alert alert-error" role="alert">
              {session
                ? "Tu cuenta es de visitante: no tiene permiso para registrar usuarios."
                : "Inicia sesión con una cuenta de administrador para registrar usuarios. Si tu sesión expiró, vuelve a entrar."}
            </p>
            <div className="auth-actions">
              {!session && <Link className="btn btn-primary" to="/login">Iniciar sesión</Link>}
              <Link className="btn btn-light" to="/">Ir al catálogo</Link>
            </div>
          </section>
        ) : (
          <div className="register-layout">
            <section className="auth-card">
              <div className="auth-head">
                <span className="panel-icon"><IconUserPlus /></span>
                <div>
                  <h1>Registrar usuario</h1>
                  <p>Crea una cuenta nueva y elige qué puede hacer.</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="auth-form" noValidate>
                <label>
                  Correo
                  <input
                    name="email"
                    type="email"
                    placeholder="nuevo@ejemplo.com"
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="off"
                  />
                </label>
                <PasswordField
                  label="Contraseña"
                  name="password"
                  placeholder="Mínimo 8 caracteres"
                  hint="Al menos 8 caracteres."
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                />
                <PasswordField
                  label="Confirmar contraseña"
                  name="confirm"
                  placeholder="Repite la contraseña"
                  value={form.confirm}
                  onChange={handleChange}
                  autoComplete="new-password"
                />

                <fieldset className="role-picker">
                  <legend>Rol</legend>
                  {ROLES.map((r) => (
                    <label key={r.value} className={`role-option ${form.role === r.value ? "is-active" : ""}`}>
                      <input
                        type="radio"
                        name="role"
                        value={r.value}
                        checked={form.role === r.value}
                        onChange={handleChange}
                      />
                      <span>
                        <strong>{r.title}</strong>
                        <small>{r.text}</small>
                      </span>
                    </label>
                  ))}
                </fieldset>

                {errors.map((m) => (
                  <p key={m} className="alert alert-error" role="alert">{m}</p>
                ))}
                {showOk && lastCreated && (
                  <p className="alert alert-ok" role="status">
                    <IconCheck /> Se registró {lastCreated.email} como {roleName(lastCreated.role).toLowerCase()}.
                  </p>
                )}
                <button type="submit" className="btn btn-primary btn-block" disabled={sending}>
                  {sending ? "Registrando..." : "Registrar usuario"}
                </button>
              </form>
            </section>

            <aside className="auth-card created-list" aria-live="polite">
              <h2>Creados en esta sesión</h2>
              {created.length === 0 ? (
                <p className="muted">Aquí aparecerán los usuarios que registres.</p>
              ) : (
                <ul>
                  {created.map((u) => (
                    <li key={u.id}>
                      <span className="created-icon"><IconCheck /></span>
                      <span className="created-email">{u.email}</span>
                      <span className={`badge ${u.role === "admin" ? "badge-admin" : ""}`}>{roleName(u.role)}</span>
                    </li>
                  ))}
                </ul>
              )}
              <p className="auth-note">
                El nuevo usuario ya puede entrar en <Link to="/login">Iniciar sesión</Link> con su correo y contraseña.
              </p>
            </aside>
          </div>
        )}
      </main>
      <footer className="footer">Catálogo PERN</footer>
    </>
  );
}
