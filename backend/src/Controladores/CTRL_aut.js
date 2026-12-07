import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";
import { db } from "../Configuracion/Base_de_datos.js";
import { users } from "../Modelos/esquema.js";
import { loginSchema } from "../validaciones/login.schema.js";
import { registerSchema } from "../validaciones/registro.schema.js";

const invalidData = (res, parsed) =>
  res.status(400).json({
    success: false,
    error: "Datos inválidos",
    details: parsed.error.issues.map((i) => ({
      campo: i.path.join("."),
      mensaje: i.message,
    })),
  });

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

// COR02: registra un nuevo usuario. La ruta ya exige verificarSesion + soloAdmin,
// así que solo un administrador con sesión puede llegar hasta aquí.
export const register = async (req, res) => {
  const parsed = registerSchema.safeParse(req.body ?? {});
  if (!parsed.success) return invalidData(res, parsed);

  const { email, password, role } = parsed.data;

  const [existente] = await db.select().from(users).where(eq(users.email, email));
  if (existente)
    return res.status(400).json({ success: false, error: "El correo ya está registrado" });

  const password_hash = await bcrypt.hash(password, 10);
  const [user] = await db
    .insert(users)
    .values({ email, password_hash, role })
    .returning({ id: users.id, email: users.email, role: users.role });

  res.status(201).json({ success: true, data: user });
};