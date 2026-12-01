import { Router } from "express";
import { login } from "../Controladores/CTRL_aut.js";
const router = Router();
router.post("/login", login);
export default router;