import "dotenv/config";
import bcrypt from "bcryptjs";
import { sql } from "../src/Configuracion/Base_de_datos.js";

const users = [
  { email: "admin@catalogo.test", pass: "1234", role: "admin" },
  { email: "user@catalogo.test", pass: "1234", role: "visitor" },
];
for (const u of users) {
  const hash = await bcrypt.hash(u.pass, 10);
  await sql`INSERT INTO users (email, password_hash, role)
            VALUES (${u.email}, ${hash}, ${u.role})
            ON CONFLICT (email) DO NOTHING`;
}
console.log("Usuarios creados");