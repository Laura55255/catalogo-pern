import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./App.css";
import ProductForm from "./ProductForm.jsx";
import { getSession, clearSession, authHeaders } from "./auth.js";
import ProductImage from "./ProductImage.jsx";
import Navbar from "./Navbar.jsx";
import { IconSearch, IconEdit, IconTrash, IconBox } from "./Icons.jsx";
const API_URL = import.meta.env.VITE_API_URL;

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirmingId, setConfirmingId] = useState(null); // producto en confirmación
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [session, setSession] = useState(getSession());
  const [search, setSearch] = useState(""); // COR03: filtro solo visual, no llama a la API
  const admin = session?.user?.role === "admin";

  const logout = () => {
    clearSession();
    setSession(null);
  };

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const res = await fetch(`${API_URL}/api/products`);
        if (!res.ok) throw new Error(`Error ${res.status}`);
        const json = await res.json();
        setProducts(json.data);
      } catch (err) {
        setError("No se pudo cargar el catálogo.");
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, []);

  const handleDelete = async (id) => {
    setDeleteError(null);
    setDeletingId(id);
    try {
      const res = await fetch(`${API_URL}/api/products/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      // 404: ya no existe en el servidor, también se retira de la lista
      if (!res.ok && res.status !== 404) throw new Error();
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setConfirmingId(null);
    } catch {
      setDeleteError("No se pudo eliminar el producto. Intenta de nuevo.");
    } finally {
      setDeletingId(null);
    }
  };

  const term = search.trim().toLowerCase();
  const visible = term ? products.filter((p) => p.name.toLowerCase().includes(term)) : products;

  return (
    <>
      <Navbar session={session} onLogout={logout} />

      <header className="hero">
        <div className="hero-inner">
          <p className="eyebrow">Catálogo en línea</p>
          <h1>Catálogo de productos</h1>
          <p className="hero-sub">
            Consulta nombre, precio e imagen de cada producto disponible.
          </p>
          {!loading && !error && (
            <div className="hero-stats">
              <span><strong>{products.length}</strong> productos</span>
            </div>
          )}
        </div>
      </header>

      <main className="container">
        {admin && <ProductForm onCreated={(p) => setProducts((prev) => [p, ...prev])} />}

        <div className="toolbar">
          <h2 className="section-title">Productos</h2>
          <label className="search">
            <IconSearch />
            <input
              type="search"
              placeholder="Buscar producto..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Buscar producto"
            />
          </label>
        </div>

        {loading && (
          <div className="grid" aria-busy="true" aria-label="Cargando catálogo">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="card skeleton">
                <div className="skeleton-img" />
                <div className="card-body">
                  <div className="skeleton-line" />
                  <div className="skeleton-line short" />
                </div>
              </div>
            ))}
          </div>
        )}
        {error && <p className="alert alert-error">{error}</p>}

        {!loading && !error && products.length === 0 && (
          <div className="empty">
            <IconBox width={40} height={40} />
            <p>Aún no hay productos en el catálogo.</p>
          </div>
        )}

        {!loading && !error && products.length > 0 && visible.length === 0 && (
          <div className="empty">
            <IconSearch width={40} height={40} />
            <p>Ningún producto coincide con "{search}".</p>
          </div>
        )}

        {deleteError && <p className="alert alert-error">{deleteError}</p>}

        <div className="grid">
          {visible.map((p) => (
            <article key={p.id} className="card">
              <Link to={`/products/${p.id}`} className="card-media" aria-label={`Ver ${p.name}`}>
                <ProductImage src={p.image} alt={p.name} />
              </Link>
              <div className="card-body">
                <h3 className="card-title">
                  <Link to={`/products/${p.id}`}>{p.name}</Link>
                </h3>
                <p className="price">${Number(p.price).toFixed(2)}</p>

                {admin && (
                  <div className="card-actions">
                    {confirmingId === p.id ? (
                      <div className="confirm" role="alertdialog" aria-label="Confirmar eliminación">
                        <p>¿Eliminar <strong>{p.name}</strong>?</p>
                        <button className="btn btn-danger" onClick={() => handleDelete(p.id)} disabled={deletingId === p.id}>
                          {deletingId === p.id ? "Eliminando..." : "Confirmar"}
                        </button>
                        <button className="btn btn-light" onClick={() => setConfirmingId(null)} disabled={deletingId === p.id}>
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <>
                        <Link className="btn btn-light" to={`/products/${p.id}`}>
                          <IconEdit /> Editar
                        </Link>
                        <button
                          className="btn btn-outline-danger btn-delete"
                          onClick={() => {
                            setDeleteError(null);
                            setConfirmingId(p.id);
                          }}
                        >
                          <IconTrash /> Eliminar
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </main>

      <footer className="footer">Catálogo PERN</footer>
    </>
  );
}
