// Pruebas INV01 · Acceso por roles (issue #7)
// 401 sin sesión · 403 sin permiso · administrador autorizado
// Se simula la base de datos para no depender de Neon.
import { jest, describe, test, expect, beforeEach } from "@jest/globals";
import jwt from "jsonwebtoken";

process.env.JWT_SECRET = "secreto-de-pruebas";

import { db, dbMock as sqlMock } from "./dbMock.js";
jest.unstable_mockModule("../src/Configuracion/Base_de_datos.js", () => ({
  db,
}));

const { default: express } = await import("express");
const { default: request } = await import("supertest");
const { createProduct, updateProduct, deleteProduct, getProducts } =
  await import("../src/Controladores/CTRL_productos.js");
const { verificarSesion, soloAdmin } =
  await import("../src/Middleware/autorizacion.js");

const app = express();
app.use(express.json());
app.get("/api/products", getProducts); // público
app.post("/api/products", verificarSesion, soloAdmin, createProduct);
app.put("/api/products/:id", verificarSesion, soloAdmin, updateProduct);
app.delete("/api/products/:id", verificarSesion, soloAdmin, deleteProduct);

const token = (role, opts = {}) =>
  jwt.sign({ id: 1, role }, process.env.JWT_SECRET, { expiresIn: "1h", ...opts });
const bearer = (t) => ({ Authorization: `Bearer ${t}` });

const IMG = "https://picsum.photos/seed/gorra/400/300";
const body = { name: "Gorra azul", price: 150, image: IMG };
const gorra = { id: 1, name: "Gorra azul", price: "150.00", image: IMG };

// Las tres acciones protegidas
const acciones = [
  ["POST", (h) => request(app).post("/api/products").set(h).send(body)],
  ["PUT", (h) => request(app).put("/api/products/1").set(h).send(body)],
  ["DELETE", (h) => request(app).delete("/api/products/1").set(h)],
];

describe("INV01 · acceso por roles", () => {
  beforeEach(() => sqlMock.mockReset());

  describe("401 sin sesión", () => {
    test.each(acciones)("%s sin token responde 401", async (_m, llamar) => {
      const res = await llamar({});
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(sqlMock).not.toHaveBeenCalled();
    });

    test("token inválido responde 401", async () => {
      const res = await request(app)
        .delete("/api/products/1")
        .set(bearer("token.falso.123"));
      expect(res.status).toBe(401);
      expect(sqlMock).not.toHaveBeenCalled();
    });

    test("token expirado responde 401", async () => {
      const vencido = token("admin", { expiresIn: -10 });
      const res = await request(app).delete("/api/products/1").set(bearer(vencido));
      expect(res.status).toBe(401);
    });

    test("el visitante sí puede consultar sin sesión (GET 200)", async () => {
      sqlMock.mockResolvedValue([gorra]);
      await request(app).get("/api/products").expect(200);
    });
  });

  describe("403 sin permiso", () => {
    test.each(acciones)("%s con rol visitor responde 403", async (_m, llamar) => {
      const res = await llamar(bearer(token("visitor")));
      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(sqlMock).not.toHaveBeenCalled();
    });
  });

  describe("administrador autorizado", () => {
    test("POST con rol admin responde 201", async () => {
      sqlMock.mockResolvedValue([gorra]);
      const res = await request(app)
        .post("/api/products")
        .set(bearer(token("admin")))
        .send(body);
      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(1);
    });

    test("PUT con rol admin responde 200", async () => {
      sqlMock.mockResolvedValue([gorra]);
      const res = await request(app)
        .put("/api/products/1")
        .set(bearer(token("admin")))
        .send(body);
      expect(res.status).toBe(200);
    });

    test("DELETE con rol admin responde 200", async () => {
      sqlMock.mockResolvedValue([gorra]);
      const res = await request(app)
        .delete("/api/products/1")
        .set(bearer(token("admin")));
      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(1);
    });
  });
});