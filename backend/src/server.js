import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import Rutas_productos from "./Rutas/Rutas_productos.js";
import Rutas_aut from "./Rutas/Rutas_aut.js";
import { UPLOAD_DIR, UPLOAD_URL_PREFIX } from "./Configuracion/uploads.js";

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
// Las imágenes se piden desde otro origen (el frontend), por eso "cross-origin"
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(morgan("dev"));
app.use(express.json());

// Archivos de imagen guardados en disco
app.use(UPLOAD_URL_PREFIX, express.static(UPLOAD_DIR, { maxAge: "7d", index: false }));

app.use("/api/products", Rutas_productos);
app.use("/api/auth", Rutas_aut);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API en puerto ${PORT}`));