import { z } from "zod";

// DTO de entrada: name y price. La imagen llega como archivo (campo "image")
// y el controlador guarda su ruta (/uploads/xxx.jpg).
// Por compatibilidad también se acepta una URL en el campo "image" (texto).
export const productSchema = z.object({
  name: z.string().trim().min(1, "El nombre es obligatorio"),
  price: z.coerce.number().positive("El precio debe ser un número mayor que 0"),
  image: z
    .string()
    .trim()
    .url("La imagen debe ser un archivo o una URL válida")
    .optional(),
});
