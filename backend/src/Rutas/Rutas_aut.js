import { Router } from "express";
import { login, register } from "../Controladores/CTRL_aut.js";
import { verificarSesion, soloAdmin } from "../Middleware/autorizacion.js";

const router = Router();
router.post("/login", login);
router.post("/register", verificarSesion, soloAdmin, register);
export default router;