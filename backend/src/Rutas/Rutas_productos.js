import { Router } from "express";
import {getProducts,getProductById,createProduct,updateProduct,deleteProduct,} from "../Controladores/CTRL_productos.js";
import { subirImagen } from "../Middleware/subirImagen.js";

const router = Router();
router.get("/", getProducts);
router.get("/:id", getProductById);
router.post("/", subirImagen, createProduct);
router.put("/:id", subirImagen, updateProduct);
router.delete("/:id", deleteProduct);
export default router;
