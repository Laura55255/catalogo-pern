// Pruebas de subida de imágenes: el archivo se guarda en disco y la BD guarda solo la ruta.
import { jest, describe, test, expect, beforeEach, afterAll } from "@jest/globals";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

process.env.UPLOAD_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "catalogo-"));

const sqlMock = jest.fn();
jest.unstable_mockModule("../src/Configuracion/Base_de_datos.js", () => ({ sql: sqlMock }));

const { default: express } = await import("express");
const { default: request } = await import("supertest");
const { default: Rutas_productos } = await import("../src/Rutas/Rutas_productos.js");

const app = express();
app.use(express.json());
app.use("/api/products", Rutas_productos);

// PNG válido de 1x1
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64"
);
const archivos = () => fs.readdirSync(process.env.UPLOAD_DIR);

describe("Imágenes de producto", () => {
  beforeEach(() => {
    sqlMock.mockReset();
    archivos().forEach((f) => fs.unlinkSync(path.join(process.env.UPLOAD_DIR, f)));
  });
  afterAll(() => fs.rmSync(process.env.UPLOAD_DIR, { recursive: true, force: true }));

  test("POST con archivo: se guarda en disco y la BD recibe la ruta /uploads/...", async () => {
    sqlMock.mockImplementation(async (strings, name, price, image) => [{ id: 1, name, price, image }]);

    const res = await request(app)
      .post("/api/products")
      .field("name", "Gorra")
      .field("price", "120")
      .attach("image", PNG, { filename: "foto.png", contentType: "image/png" });

    expect(res.status).toBe(201);
    expect(res.body.data.image).toMatch(/^\/uploads\/[0-9a-f-]{36}\.png$/);
    expect(archivos()).toEqual([path.basename(res.body.data.image)]);
  });

  test("POST con archivo que no es imagen responde 400 y no guarda nada", async () => {
    const res = await request(app)
      .post("/api/products")
      .field("name", "Gorra")
      .field("price", "120")
      .attach("image", Buffer.from("hola"), { filename: "a.txt", contentType: "text/plain" });

    expect(res.status).toBe(400);
    expect(archivos()).toHaveLength(0);
    expect(sqlMock).not.toHaveBeenCalled();
  });

  test("POST con datos inválidos descarta el archivo ya subido", async () => {
    const res = await request(app)
      .post("/api/products")
      .field("name", "Gorra")
      .field("price", "-5")
      .attach("image", PNG, { filename: "foto.png", contentType: "image/png" });

    expect(res.status).toBe(400);
    expect(archivos()).toHaveLength(0);
  });

  test("POST sin imagen responde 400", async () => {
    const res = await request(app).post("/api/products").send({ name: "Gorra", price: 10 });
    expect(res.status).toBe(400);
    expect(sqlMock).not.toHaveBeenCalled();
  });

  test("PUT con archivo nuevo borra el archivo anterior", async () => {
    const vieja = path.join(process.env.UPLOAD_DIR, "vieja.png");
    fs.writeFileSync(vieja, PNG);
    sqlMock.mockImplementation(async (strings, name, price, image) => [
      { id: 1, name, price, image, old_image: "/uploads/vieja.png" },
    ]);

    const res = await request(app)
      .put("/api/products/1")
      .field("name", "Gorra")
      .field("price", "120")
      .attach("image", PNG, { filename: "nueva.png", contentType: "image/png" });

    expect(res.status).toBe(200);
    expect(res.body.data.old_image).toBeUndefined();
    expect(fs.existsSync(vieja)).toBe(false);
    expect(archivos()).toHaveLength(1);
  });

  test("DELETE borra también el archivo de imagen", async () => {
    const f = path.join(process.env.UPLOAD_DIR, "x.png");
    fs.writeFileSync(f, PNG);
    sqlMock.mockResolvedValue([{ id: 1, name: "Gorra", price: "1", image: "/uploads/x.png" }]);

    const res = await request(app).delete("/api/products/1");
    expect(res.status).toBe(200);
    expect(fs.existsSync(f)).toBe(false);
  });
});
