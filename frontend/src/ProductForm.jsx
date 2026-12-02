import { useRef, useState } from "react";
import { authHeaders } from "./auth.js";

const API_URL = import.meta.env.VITE_API_URL;

const toFormData = (form, file) => {
  const data = new FormData();
  data.append("name", form.name);
  data.append("price", form.price);
  if (file) data.append("image", file);
  return data;
};

export default function ProductForm({ onCreated }) {
  const [form, setForm] = useState({ name: "", price: "" });
  const [file, setFile] = useState(null);
  const fileInput = useRef(null);
  const [errors, setErrors] = useState([]);
  const [sending, setSending] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setSending(true);
    try {
      const res = await fetch(`${API_URL}/api/products`, {
        method: "POST",
        // Sin Content-Type: el navegador lo arma solo (multipart/form-data)
        headers: authHeaders(),
        body: toFormData(form, file),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrors(
          json.details?.map((d) => d.mensaje) ?? [json.error ?? "Error al guardar"]
        );
        return;
      }
      onCreated(json.data);
      setForm({ name: "", price: "" });
      setFile(null);
      if (fileInput.current) fileInput.current.value = "";
    } catch {
      setErrors(["No se pudo conectar con el servidor."]);
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form">
      <h2>Registrar producto</h2>
      <input name="name" placeholder="Nombre" value={form.name} onChange={handleChange} />
      <input name="price" type="number" step="0.01" placeholder="Precio" value={form.price} onChange={handleChange} />
      <input ref={fileInput} name="image" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(e) => setFile(e.target.files[0] ?? null)} />
      {errors.map((m) => (
        <p key={m} className="error">{m}</p>
      ))}
      <button type="submit" disabled={sending}>
        {sending ? "Guardando..." : "Guardar"}
      </button>
    </form>
  );
}