import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import Rutas_productos from "./Rutas/Rutas_productos.js";

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());

app.use("/api/products", Rutas_productos);
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API en puerto ${PORT}`));