// Sesión del usuario en React (INV01).
// Se guarda el token y el usuario que devuelve POST /api/auth/login.
const KEY = "catalogo-sesion";

// COR04: el token dura 1 hora. Si ya expiró, la sesión se descarta para que
// la interfaz no muestre botones de admin que el servidor va a rechazar (401).
const tokenExpirado = (token) => {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return typeof payload.exp === "number" && payload.exp * 1000 <= Date.now();
  } catch {
    return true; // token ilegible: se trata como inválido
  }
};

export const getSession = () => {
  try {
    const session = JSON.parse(localStorage.getItem(KEY)); // { token, user: { id, email, role } }
    if (!session?.token) return null;
    if (tokenExpirado(session.token)) {
      localStorage.removeItem(KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
};

export const saveSession = (token, user) => {
  localStorage.setItem(KEY, JSON.stringify({ token, user }));
};

// Cerrar sesión: se borra el token y el usuario vuelve a ser visitante.
export const clearSession = () => localStorage.removeItem(KEY);

export const isAdmin = () => getSession()?.user?.role === "admin";

// Encabezado para crear, editar o eliminar: Authorization: Bearer <token>
export const authHeaders = () => {
  const token = getSession()?.token;
  return token ? { Authorization: `Bearer ${token}` } : {};
};
