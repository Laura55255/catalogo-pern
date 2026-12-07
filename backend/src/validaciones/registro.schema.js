import { z } from "zod";
 
// DTO de entrada para POST /api/auth/register
// Solo un administrador puede llegar aquí (ver Rutas_aut.js), por eso
// se permite elegir el rol del nuevo usuario; si no se envía, es "visitor".
export const registerSchema = z.object({
  email: z.email(),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres"),
  role: z.enum(["visitor", "admin"]).optional().default("visitor"),
});
 