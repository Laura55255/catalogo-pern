// Pruebas COR02 · POST /api/auth/register
// 401 sin sesión · 403 sin rol admin · 400 datos inválidos · 201 alta correcta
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
const { default: Rutas_aut } = await import("../src/Rutas/Rutas_aut.js");

const app = express();
app.use(express.json());
app.use("/api/auth", Rutas_aut);

const token = (role, opts = {}) =>
  jwt.sign({ id: 1, role }, process.env.JWT_SECRET, { expiresIn: "1h", ...opts });
const bearer = (t) => ({ Authorization: `Bearer ${t}` });

const nuevo = { email: "nuevo@itcelaya.edu.mx", password: "Nuevo1234", role: "visitor" };

describe("POST /api/auth/register (COR02)", () => {
  beforeEach(() => sqlMock.mockReset());

  test("sin token responde 401 y no consulta la base de datos", async () => {
    const res = await request(app).post("/api/auth/register").send(nuevo);
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(sqlMock).not.toHaveBeenCalled();
  });

  test("token inválido responde 401", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .set(bearer("token.falso.123"))
      .send(nuevo);
    expect(res.status).toBe(401);
  });

  test("con rol visitor responde 403 y no consulta la base de datos", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .set(bearer(token("visitor")))
      .send(nuevo);
    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(sqlMock).not.toHaveBeenCalled();
  });

  test("con rol admin pero correo inválido responde 400 y no consulta la base de datos", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .set(bearer(token("admin")))
      .send({ email: "no-es-correo", password: "Nuevo1234" });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(sqlMock).not.toHaveBeenCalled();
  });

  test("con rol admin pero contraseña corta responde 400", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .set(bearer(token("admin")))
      .send({ email: "nuevo@itcelaya.edu.mx", password: "123" });
    expect(res.status).toBe(400);
    expect(sqlMock).not.toHaveBeenCalled();
  });

  test("correo ya registrado responde 400 y no inserta", async () => {
    sqlMock.mockResolvedValueOnce([{ id: 9, email: nuevo.email }]); // SELECT encuentra uno existente

    const res = await request(app)
      .post("/api/auth/register")
      .set(bearer(token("admin")))
      .send(nuevo);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(sqlMock).toHaveBeenCalledTimes(1); // solo el SELECT, nunca el INSERT
  });

  test("con rol admin y datos válidos responde 201 y no expone el hash", async () => {
    sqlMock.mockResolvedValueOnce([]); // SELECT: correo libre
    sqlMock.mockResolvedValueOnce([{ id: 3, email: nuevo.email, role: "visitor" }]); // INSERT

    const res = await request(app)
      .post("/api/auth/register")
      .set(bearer(token("admin")))
      .send(nuevo);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.email).toBe(nuevo.email);
    expect(res.body.data.password_hash).toBeUndefined();
    expect(sqlMock).toHaveBeenCalledTimes(2); // SELECT + INSERT
  });
});