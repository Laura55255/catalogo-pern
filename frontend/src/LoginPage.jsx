import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./App.css";
import { saveSession } from "./auth.js";

const API_URL = import.meta.env.VITE_API_URL;

export default function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSending(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (res.status === 400) return setError("Escribe un correo válido y tu contraseña.");
      if (res.status === 401) return setError("Correo o contraseña incorrectos.");
      if (!res.ok) throw new Error();

      saveSession(json.token, json.user);
      navigate("/");
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="container">
      <Link to="/">← Volver al catálogo</Link>
      <form onSubmit={handleSubmit} className="form">
        <h2>Iniciar sesión</h2>
        <input name="email" type="email" placeholder="Correo" value={form.email} onChange={handleChange} autoComplete="username" />
        <input name="password" type="password" placeholder="Contraseña" value={form.password} onChange={handleChange} autoComplete="current-password" />
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={sending}>
          {sending ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </main>
  );
}