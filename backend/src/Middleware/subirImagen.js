import multer from "multer";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { UPLOAD_DIR } from "../Configuracion/uploads.js";

const EXT_POR_TIPO = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const MAX_MB = 5;

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOAD_DIR),
    // Nombre generado por el servidor: evita colisiones y rutas maliciosas
    filename: (req, file, cb) => cb(null, `${randomUUID()}${EXT_POR_TIPO[file.mimetype]}`),
  }),
  fileFilter: (req, file, cb) => {
    if (EXT_POR_TIPO[file.mimetype]) return cb(null, true);
    cb(new multer.MulterError("LIMIT_UNEXPECTED_FILE", "image"));
  },
  limits: { fileSize: MAX_MB * 1024 * 1024, files: 1 },
});

// Recibe un campo "image" (archivo). Si la petición es JSON, no hace nada.
export const subirImagen = (req, res, next) => {
  upload.single("image")(req, res, (err) => {
    if (!err) return next();
    const mensaje =
      err.code === "LIMIT_FILE_SIZE"
        ? `La imagen no debe pesar más de ${MAX_MB} MB`
        : err instanceof multer.MulterError
          ? "La imagen debe ser JPG, PNG, WEBP o GIF"
          : "No se pudo procesar la imagen";
    res.status(400).json({
      success: false,
      error: "Datos inválidos",
      details: [{ campo: "image", mensaje }],
    });
  });
};
