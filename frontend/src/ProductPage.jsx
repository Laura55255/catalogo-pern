import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "./App.css";
import { authHeaders, isAdmin, getSession } from "./auth.js";
import Navbar from "./Navbar.jsx";
import { IconArrowLeft, IconEdit, IconCheck } from "./Icons.jsx";
import ProductImage from "./ProductImage.jsx";

const API_URL = import.meta.env.VITE_API_URL;
const toForm = (p) => ({ name: p.name, price: String(p.price), image: p.image ?? "" });

export default function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null); // último dato confirmado
  const [form, setForm] = useState({ name: "", price: "", image: "" });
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
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify(form), // PUT guarda el formulario completo
      });
      const json = await res.json();
      if (!res.ok) {
        setErrors(json.details?.map((d) => d.mensaje) ?? [json.error ?? "Error al guardar"]);
        return; // product NO cambia: se conserva el último dato confirmado
      }
      setProduct(json.data);
      setForm(toForm(json.data));
      setSaved(true);
    } catch {
      setErrors(["No se pudo conectar con el servidor."]);
    } finally {
      setSending(false);
    }
  };

  // COR03: misma estructura (barra + contenedor) en todos los estados
  const layout = (children) => (
    <>
      <Navbar session={getSession()} />
      <main className="container">
        <Link className="back-link" to="/">
          <IconArrowLeft /> Volver al catálogo
        </Link>
        {children}
      </main>
      <footer className="footer">Catálogo PERN · TecNM Celaya · Datos ficticios</footer>
    </>
  );

  if (status === "loading")
    return layout(
      <div className="product-detail">
        <div className="card skeleton"><div className="skeleton-img square" /></div>
        <div className="card skeleton detail-info">
          <div className="skeleton-line" />
          <div className="skeleton-line short" />
        </div>
      </div>
    );
  if (status === "notfound")
    return layout(<div className="empty"><p>Producto no encontrado.</p></div>);
  if (status === "failed")
    return layout(<p className="alert alert-error">No se pudo cargar el producto.</p>);

  return layout(
    <div className="product-detail">
      <div className="card detail-media">
        <ProductImage src={product.image} alt={product.name} />
      </div>

      <div className="detail-side">
        <section className="card detail-info">
          <span className="tag">Producto #{product.id}</span>
          <h1>{product.name}</h1>
          <p className="price price-lg">${Number(product.price).toFixed(2)}</p>
        </section>

        {isAdmin() && (
          <form onSubmit={handleSubmit} className="form panel">
            <div className="panel-head">
              <span className="panel-icon"><IconEdit /></span>
              <div>
                <h2>Editar producto</h2>
                <p>Los cambios se guardan en la base de datos.</p>
              </div>
            </div>
            <label>
              Nombre
              <input name="name" placeholder="Nombre" value={form.name} onChange={handleChange} />
            </label>
            <label>
              Precio
              <input name="price" type="number" step="0.01" placeholder="0.00" value={form.price} onChange={handleChange} />
            </label>
            <label>
              URL de la imagen
              <input name="image" type="url" placeholder="https://..." value={form.image} onChange={handleChange} />
            </label>
            {errors.map((m) => <p key={m} className="alert alert-error">{m}</p>)}
            {saved && <p className="alert alert-ok"><IconCheck /> Producto actualizado.</p>}
            <button type="submit" className="btn btn-primary" disabled={sending}>
              {sending ? "Guardando..." : "Guardar cambios"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
