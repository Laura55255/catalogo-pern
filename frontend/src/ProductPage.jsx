import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "./App.css";
import { authHeaders, isAdmin } from "./auth.js";
import { imageUrl } from "./imageUrl.js";

const API_URL = import.meta.env.VITE_API_URL;
const toFormData = (form, file) => {
  const data = new FormData();
  data.append("name", form.name);
  data.append("price", form.price);
  if (file) data.append("image", file); // si no hay archivo, el servidor conserva la imagen actual
  return data;
};
const toForm = (p) => ({ name: p.name, price: String(p.price) });

export default function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null); // último dato confirmado
  const [form, setForm] = useState({ name: "", price: "" });
  const [file, setFile] = useState(null); // nueva imagen (opcional)
  const fileInput = useRef(null);
  const [status, setStatus] = useState("loading"); // loading | ready | notfound | failed
  const [errors, setErrors] = useState([]);
  const [saved, setSaved] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${API_URL}/api/products/${id}`);
        if (res.status === 404) return setStatus("notfound");
        if (!res.ok) throw new Error();
        const json = await res.json();
        setProduct(json.data);
        setForm(toForm(json.data));
        setStatus("ready");
      } catch {
        setStatus("failed");
      }
    };
    load();
  }, [id]);

  const handleChange = (e) => {
    setSaved(false);
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setSaved(false);
    setSending(true);
    try {
      const res = await fetch(`${API_URL}/api/products/${id}`, {
        method: "PUT",
        // Sin Content-Type: el navegador lo arma solo (multipart/form-data)
        headers: authHeaders(),
        body: toFormData(form, file),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrors(json.details?.map((d) => d.mensaje) ?? [json.error ?? "Error al guardar"]);
        return; // product NO cambia: se conserva el último dato confirmado
      }
      setProduct(json.data);
      setForm(toForm(json.data));
      setFile(null);
      if (fileInput.current) fileInput.current.value = "";
      setSaved(true);
    } catch {
      setErrors(["No se pudo conectar con el servidor."]);
    } finally {
      setSending(false);
    }
  };

  if (status === "loading") return <main className="container"><p>Cargando...</p></main>;
  if (status === "notfound")
    return (
      <main className="container">
        <p className="error">Producto no encontrado.</p>
        <Link to="/">Volver al catálogo</Link>
      </main>
    );
  if (status === "failed")
    return (
      <main className="container">
        <p className="error">No se pudo cargar el producto.</p>
        <Link to="/">Volver al catálogo</Link>
      </main>
    );

  return (
    <main className="container">
      <Link to="/">← Volver al catálogo</Link>

      <article className="card">
        <img src={imageUrl(product.image)} alt={product.name} />
        <h2>{product.name}</h2>
        <p className="price">${Number(product.price).toFixed(2)}</p>
      </article>


      {isAdmin() && (
      <form onSubmit={handleSubmit} className="form">
        <h2>Editar producto</h2>
        <input name="name" placeholder="Nombre" value={form.name} onChange={handleChange} />
        <input name="price" type="number" step="0.01" placeholder="Precio" value={form.price} onChange={handleChange} />
        <label>
          Cambiar imagen (opcional)
          <input ref={fileInput} name="image" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(e) => { setSaved(false); setFile(e.target.files[0] ?? null); }} />
        </label>
        {errors.map((m) => <p key={m} className="error">{m}</p>)}
        {saved && <p className="ok">Producto actualizado.</p>}
        <button type="submit" disabled={sending}>
          {sending ? "Guardando..." : "Guardar cambios"}
        </button>
      </form>
      )}
    </main>
  );
}