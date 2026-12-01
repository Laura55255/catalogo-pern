// INV01 · Propuesta de verificación de identidad (401) y rol (403) en Express
import jwt from "jsonwebtoken";

// 401: no hay sesión válida (sin token, token mal formado, firmado con otra clave o expirado)
export const verificarSesion = (req, res, next) => {
  const [tipo, token] = (req.headers.authorization ?? "").split(" ");
  if (tipo !== "Bearer" || !token)
    return res.status(401).json({ success: false, error: "Sesión requerida" });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ success: false, error: "Sesión inválida o expirada" });
  }
};

// 403: hay sesión, pero el rol no tiene permiso
export const soloAdmin = (req, res, next) => {
  if (req.user?.role !== "admin")
    return res.status(403).json({ success: false, error: "Permiso denegado" });
  next();
};