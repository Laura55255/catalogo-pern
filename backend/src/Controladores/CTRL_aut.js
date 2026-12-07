import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";
import { db } from "../Configuracion/Base_de_datos.js";
import { users } from "../Modelos/esquema.js";
import { loginSchema } from "../validaciones/login.schema.js";

export const login = async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ success: false, error: "Datos inválidos" });

  const { email, password } = parsed.data;
  const [user] = await db.select().from(users).where(eq(users.email, email));
  const ok = user && (await bcrypt.compare(password, user.password_hash));
  if (!ok)
    return res.status(401).json({ success: false, error: "Correo o contraseña incorrectos" });

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
  res.status(200).json({ success: true, token, user: { id: user.id, email: user.email, role: user.role } });
};