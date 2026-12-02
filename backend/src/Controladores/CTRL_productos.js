import { sql } from "../Configuracion/Base_de_datos.js";
import { productSchema } from "../validaciones/producto.schema.js";
import { UPLOAD_URL_PREFIX, deleteImageFile } from "../Configuracion/uploads.js";

const MAX_INT = 2147483647;

// Convierte el :id de la URL en entero válido; si no lo es, devuelve null
const parseId = (raw) => {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 && id <= MAX_INT ? id : null;
};

const notFound = (res) =>
  res.status(404).json({ success: false, error: "Producto no encontrado" });

// Si la validación falla, el archivo recién subido ya está en disco: se descarta
const invalidData = async (res, parsed, file) => {
  if (file) await deleteImageFile(`${UPLOAD_URL_PREFIX}/${file.filename}`);
  return res.status(400).json({
    success: false,
    error: "Datos inválidos",
    details: parsed.error.issues.map((i) => ({
      campo: i.path.join("."),
      mensaje: i.message,
    })),
  });
};

// Ruta que se guarda en la BD: archivo subido > URL enviada > nada
const resolveImage = (req, parsed) =>
  req.file ? `${UPLOAD_URL_PREFIX}/${req.file.filename}` : parsed.data.image;

export const getProducts = async (req, res) => {
  const data = await sql`SELECT * FROM products ORDER BY created_at DESC`;
  res.status(200).json({ success: true, data });
};

// HU03: carga un producto por ID
export const getProductById = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return notFound(res);

  const [product] = await sql`SELECT * FROM products WHERE id = ${id}`;
  if (!product) return notFound(res);

  res.status(200).json({ success: true, data: product });
};

export const createProduct = async (req, res) => {
  const parsed = productSchema.safeParse(req.body ?? {});
  if (!parsed.success) return invalidData(res, parsed, req.file);

  const image = resolveImage(req, parsed);
  if (!image)
    return res.status(400).json({
      success: false,
      error: "Datos inválidos",
      details: [{ campo: "image", mensaje: "La imagen es obligatoria" }],
    });

  const { name, price } = parsed.data;
  const [product] = await sql`
    INSERT INTO products (name, price, image)
    VALUES (${name}, ${price}, ${image})
    RETURNING *`;

  res.status(201).json({ success: true, data: product });
};

// HU03: guarda el formulario completo (la imagen es opcional: si no se envía, se conserva)
export const updateProduct = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    if (req.file) await deleteImageFile(`${UPLOAD_URL_PREFIX}/${req.file.filename}`);
    return notFound(res);
  }

  const parsed = productSchema.safeParse(req.body ?? {});
  if (!parsed.success) return invalidData(res, parsed, req.file);

  const { name, price } = parsed.data;
  const image = resolveImage(req, parsed) ?? null;

  // Una sola consulta: actualiza y devuelve también la imagen anterior
  const [row] = await sql`
    WITH old AS (SELECT image FROM products WHERE id = ${id})
    UPDATE products
    SET name = ${name}, price = ${price}, image = COALESCE(${image}, image)
    WHERE id = ${id}
    RETURNING *, (SELECT image FROM old) AS old_image`;

  if (!row) {
    if (req.file) await deleteImageFile(`${UPLOAD_URL_PREFIX}/${req.file.filename}`);
    return notFound(res);
  }

  const { old_image, ...product } = row;
  // Se reemplazó la imagen: se borra el archivo anterior del disco
  if (image && old_image && old_image !== product.image) await deleteImageFile(old_image);

  res.status(200).json({ success: true, data: product });
};

// HU04: elimina un producto por ID
export const deleteProduct = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return notFound(res);

  const [product] = await sql`
    DELETE FROM products
    WHERE id = ${id}
    RETURNING *`;

  if (!product) return notFound(res);

  await deleteImageFile(product.image); // también se elimina el archivo de imagen

  res.status(200).json({ success: true, data: product });
};