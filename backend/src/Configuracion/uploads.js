import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Carpeta donde se guardan los archivos de imagen.
// Se puede cambiar con UPLOAD_DIR (p. ej. el punto de montaje de un disco persistente).
export const UPLOAD_DIR = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.resolve(__dirname, "../../uploads");

// Prefijo público con el que se guarda la ruta en la base de datos
export const UPLOAD_URL_PREFIX = "/uploads";

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Borra un archivo de imagen a partir de la ruta guardada en la BD (/uploads/xxx.jpg).
// Ignora URLs externas y nunca sale de UPLOAD_DIR.
export const deleteImageFile = async (imagePath) => {
  if (typeof imagePath !== "string" || !imagePath.startsWith(`${UPLOAD_URL_PREFIX}/`)) return;
  const file = path.join(UPLOAD_DIR, path.basename(imagePath));
  try {
    await fs.promises.unlink(file);
  } catch (err) {
    if (err.code !== "ENOENT") console.error("No se pudo borrar la imagen:", err.message);
  }
};
