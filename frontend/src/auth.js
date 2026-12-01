// Sesión del usuario en React (INV01).
// Se guarda el token y el usuario que devuelve POST /api/auth/login.
const KEY = "catalogo-sesion";

export const getSession = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)); // { token, user: { id, email, role } }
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