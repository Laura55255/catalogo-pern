import "dotenv/config";
import bcrypt from "bcryptjs";
import { db } from "../src/Configuracion/Base_de_datos.js";
import { users } from "../src/Modelos/esquema.js";

const usuarios = [
  { email: "admin@catalogo.test", pass: "1234", role: "admin" },
  { email: "user@catalogo.test", pass: "1234", role: "visitor" },
];
for (const u of usuarios) {
  const hash = await bcrypt.hash(u.pass, 10);
  await db
    .insert(users)
    .values({ email: u.email, password_hash: hash, role: u.role })
    .onConflictDoNothing({ target: users.email });
}
console.log("Usuarios creados");