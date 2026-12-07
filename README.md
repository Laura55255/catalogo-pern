# Catálogo PERN

Aplicación para consultar, crear, editar y eliminar productos de un comercio pequeño.
Cada producto tiene identificador, nombre, precio e imagen (URL). **Todos los datos son ficticios.**

Proyecto de la Unidad 4 · TECNM Celaya · Ingeniería de Software.

## Stack

| Capa | Tecnología |
|------|------------|
| Frontend | React + Vite |
| API REST | Node.js + Express (cors, helmet, morgan) |
| Base de datos | PostgreSQL en Neon (`@neondatabase/serverless`) |

## Flujo de una operación

Ejemplo: consultar el catálogo (HU01).

1. **React** (`http://localhost:5173`) pide la lista de productos al cargar la pantalla.
2. La petición llega a **Express** como `GET /api/products`. La ruta (`Rutas_productos.js`) delega la atención al controlador (`CTRL_productos.js`).
3. El **controlador** ejecuta la consulta SQL en **PostgreSQL (Neon)**, que almacena los productos y aplica las restricciones del esquema (`price > 0`, campos `NOT NULL`).
4. Express responde **200** con JSON `{ "success": true, "data": [...] }`. Si la tabla está vacía, `data` es `[]`.
5. **React** muestra los productos o un estado vacío ("Aún no hay productos en el catálogo.").

```
React (5173) ──HTTP──▶ Express (3000) ──SQL──▶ PostgreSQL (Neon)
     ▲                                              │
     └──────────── JSON / estado HTTP ◀─────────────┘
```

## Requisitos

- Node.js 20 o superior y npm
- Cuenta en [Neon](https://neon.tech) con un proyecto PostgreSQL
- Git

## Variables de entorno

| Archivo | Variable | Descripción | Ejemplo |
|---------|----------|-------------|---------|
| `backend/.env` | `DATABASE_URL` | Cadena de conexión de Neon | `postgresql://usuario:postgresql://neondb_owner:**********************-ancient-dew-bdpit2ko-pooler.c-8.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require` |
| `frontend/.env` | `VITE_API_URL` | URL de la API que consume React | `http://localhost:3000` |

Los archivos `.env` están excluidos de Git. Nunca subas credenciales reales.

## Preparación de PostgreSQL (Neon)

1. Crea un proyecto en Neon y copia la cadena de conexión (botón **Connect**).
2. Abre el **SQL Editor** de Neon.
3. Ejecuta el contenido de `database/schema.sql`: crea la tabla `products` e inserta dos productos de ejemplo.
4. Verifica con `SELECT * FROM products;` (debe devolver 2 filas).
5. Ejecuta `database/users.sql` en el SQL Editor: crea la tabla `users`.
6. Desde `backend`, crea los usuarios de prueba (ficticios):

   ```bash
   node scripts/seed-users.js
   ```

   | Correo | Contraseña | Rol |
   |--------|------------|-----|
   | `admin@itcelaya.edu.mx` | `****` | `admin` |
   | `user@itcelaya.edu.mx` | `*****` | `visitor` |

## Arranque en local

Backend:

```bash
cd backend
npm install
npm run dev
```

La API queda en `http://localhost:3000`.

Frontend (en otra terminal):

```bash
cd frontend
npm install
npm run dev
```

La aplicación queda en `http://localhost:5173`.

## Endpoints

| Método | Ruta | Descripción | Respuesta |
|--------|------|-------------|-----------|
| GET | `/api/products` | Lista los productos | 200 |
| GET | `/api/products/:id` | Obtiene un producto | 200 / 404 |
| POST | `/api/products` | Crea un producto | 201 / 400 |
| PUT | `/api/products/:id` | Actualiza el producto completo | 200 / 400 / 404 |
| DELETE | `/api/products/:id` | Elimina un producto | 200 / 404 |
| POST | `/api/auth/login` | Inicia sesión y devuelve un token | 200 / 400 / 401 |

Con datos:

```json
{ "success": true, "data": [ { "id": 2, "name": "Taza de cerámica", "price": "89.50", "image": "https://picsum.photos/seed/taza/400/300" } ] }
```

Con la tabla vacía:

```json
{ "success": true, "data": [] }
```

> POST, PUT y DELETE se agregan en las jornadas 2 a 4.

## Pruebas

### Manuales (Postman)

Petición: `GET http://localhost:3000/api/products`

| Caso | Resultado | Evidencia |
|------|-----------|-----------|
| Dos productos en la tabla | 200, `data` con 2 elementos | ![con datos](docs/evidencias/postman-con-datos.png) |
| Tabla vacía (`DELETE FROM products;`) | 200, `data: []` | ![tabla vacía](docs/evidencias/postman-tabla-vacia.png) |

Petición: `POST http://localhost:3000/api/products`

| Caso | Resultado | Evidencia |
|------|-----------|-----------|
| Producto nuevo | 200, `data` nuevo elemento | ![tabla vacía](docs/evidencias/Postman_post.jpg) |

Petición: `PUT http://localhost:3000/api/products`

| Caso | Resultado | Evidencia |
|------|-----------|-----------|
| Producto modificado | 200, `data` elemento modificaco | ![tabla vacía](docs/evidencias/Postman_put.jpg) |

Petición: `POST http://localhost:3000/api/auth/login`

| Caso | Resultado | Evidencia |
|------|-----------|-----------|
| Credenciales correctas | 200, devuelve `token` y `user` | ![login 200](docs/evidencias/login-200.jpg) |
| Contraseña incorrecta | 401, mensaje genérico | ![login 401](docs/evidencias/login-401.jpg) |
| Body vacío | 400 | ![login 400](docs/evidencias/login-400.jpg) |

### Automatizadas (Jest + Supertest)

```bash
cd backend
npm test
```

Las pruebas están en `backend/tests/productos.test.js` y simulan la base de datos, así que no necesitan conexión a Neon.

| Prueba | Resultado esperado |
|--------|--------------------|
| `GET /api/products` con dos productos | 200, `success: true`, 2 elementos en `data` |
| `GET /api/products` con la tabla vacía | 200, `{ "success": true, "data": [] }` |

## Equipo y tablero

- Tablero de GitHub Projects: _pegar enlace aquí_
- Flujo de tarjetas: Pendiente → Lista para iniciar → En desarrollo → En revisión → Liberada
- Etiquetas de incremento: `u4-j1`, `u4-j2`, …

## Despliegue (jornada 5)

| Parte | Servicio | URL |
|-------|----------|-----|
| Frontend (React compilado) | Render · Static Site `catalogo-pern-web` | https://catalogo-pern-web.onrender.com |
| API (Express) | Render · Web Service `catalogo-pern-api` | https://catalogo-pern-api.onrender.com/api/products |
| Base de datos | Neon (PostgreSQL) | — |

```
Navegador (cualquier equipo) ──▶ Static Site (dist/) ──HTTPS──▶ API en Render ──SQL──▶ Neon
```

### Compilación de React

```bash
cd frontend
npm install
npm run build
```

Genera `frontend/dist/` (`index.html` + `assets/`). En Render el Static Site usa:

| Campo | Valor |
|-------|-------|
| Repositorio / rama | `main` |
| Root Directory | `frontend` |
| Build Command | `npm install && npm run build` |
| Publish Directory | `dist` |

### Variables del entorno de despliegue

Se configuran en el panel de Render (**Environment**), nunca en el repositorio.

| Archivo | Variable | Descripción | Ejemplo |
|---------|----------|-------------|---------|
| `backend/.env` | `DATABASE_URL` | Cadena de conexión de Neon | `postgresql://usuario:contraseña@host/neondb?sslmode=require` |
| `backend/.env` | `JWT_SECRET` | Secreto para firmar los tokens de sesión | `cadena-larga-aleatoria-de-ejemplo` |
| `backend/.env` | `FRONTEND_URL` | Origen de React permitido por CORS | `http://localhost:5173` |
| `frontend/.env` | `VITE_API_URL` | URL de la API que consume React | `http://localhost:3000` |

Notas:

- `VITE_API_URL` se incorpora **al compilar**. Si cambia, hay que volver a desplegar el frontend.
- `FRONTEND_URL` debe coincidir exactamente con el origen del frontend; si no, el navegador bloquea las peticiones por CORS.
- Para que `/products/:id` abra al recargar, el Static Site necesita una regla de reescritura `/*` → `/index.html` (Render → **Redirects/Rewrites**).
- El Web Service gratuito se suspende por inactividad: la primera petición puede tardar en responder.

### Comprobar la URL de la API

1. Abrir `https://catalogo-pern-api.onrender.com/api/products`: debe responder **200** con `{ "success": true, "data": [...] }` y los productos de Neon.
2. Abrir `https://catalogo-pern-web.onrender.com` desde **otro equipo** (u otra red): el catálogo debe cargar la misma lista.
3. En las herramientas del navegador (pestaña Network), las peticiones deben ir a la URL de Render y no a `localhost`.

| Verificación | Resultado | Evidencia |
|--------------|-----------|-----------|
| Compilación de React | `vite build` correcto, genera `dist/` | ![build](docs/evidencias/hu05-react-build.png) |
| Sitio estático publicado | Deploy **Live** en Render | ![static live](docs/evidencias/hu05-render-static-live.png) |
| API pública | `GET /api/products` devuelve JSON desde Neon | ![api](docs/evidencias/hu05-api-render.png) |
| Catálogo en la web | Lista de productos cargada desde PostgreSQL | ![web](docs/evidencias/hu05-web-catalogo.png) |

### CRUD en el entorno de práctica

Con datos ficticios, sobre la URL pública: crear (formulario **Registrar producto**), consultar (lista y detalle), editar (detalle del producto) y eliminar (botón **Eliminar**). Evidencias de cada operación en `docs/evidencias/` (Postman y React, jornadas 1 a 4).

## Acceso por roles (INV01)

Cualquier persona puede consultar el catálogo sin iniciar sesión. Crear, editar y eliminar productos exige iniciar sesión con rol de administrador. El diagrama del flujo y la propuesta completa están en [`docs/inv01-acceso-por-roles.md`](docs/inv01-acceso-por-roles.md).

### Roles y matriz de permisos

| Acción | Sin sesión | Usuario `visitor` (con sesión) | Administrador (`admin`) |
|--------|:---:|:---:|:---:|
| Consultar productos (GET) | Sí | Sí | Sí |
| Crear producto (POST) | 401 | 403 | Sí |
| Editar producto (PUT) | 401 | 403 | Sí |
| Eliminar producto (DELETE) | 401 | 403 | Sí |

- **401**: no hay sesión válida (falta el token, es inválido o expiró).
- **403**: hay sesión, pero el rol no es `admin`.

### Flujo de inicio de sesión

1. React (`LoginPage.jsx`) envía `{ email, password }` a `POST /api/auth/login`.
2. Express valida el cuerpo con Zod (400 si es inválido), busca al usuario en `users` y compara la contraseña con el hash guardado (bcryptjs).
3. Si las credenciales son incorrectas responde **401**.
4. Si son correctas responde **200** con `{ token, user }`. El token (JWT) lleva `id` y `role`, y dura 1 hora.
5. React guarda la sesión (`frontend/src/auth.js`) y envía `Authorization: Bearer <token>` en las peticiones de crear, editar y eliminar.
6. Los botones y formularios de administración solo se muestran si el rol es `admin`. Esto es solo comodidad: la seguridad real está en Express.
7. Al cerrar sesión, React borra el token y el usuario vuelve a ser visitante.

### Dónde se comprueban identidad y rol en Express

Dos middlewares en `backend/src/Middleware/autorizacion.js` se ejecutan **antes del controlador**:

| Middleware | Qué comprueba | Si falla |
|------------|---------------|----------|
| `verificarSesion` | Identidad: que el token exista, esté bien firmado con `JWT_SECRET` y no haya expirado | 401 |
| `soloAdmin` | Permiso: que el rol del token sea `admin` | 403 |

Se aplican en `backend/src/Rutas/Rutas_productos.js` a POST, PUT y DELETE. El GET queda sin middlewares, por eso es público:

```js
router.get("/", getProducts);
router.get("/:id", getProductById);
router.post("/", verificarSesion, soloAdmin, createProduct);
router.put("/:id", verificarSesion, soloAdmin, updateProduct);
router.delete("/:id", verificarSesion, soloAdmin, deleteProduct);
```

### Pruebas de acceso

Automatizadas (`backend/tests/roles.test.js`, con la base simulada):

| Caso | Resultado |
|------|-----------|
| POST, PUT o DELETE sin token | 401 |
| Token inválido o expirado | 401 |
| POST, PUT o DELETE con rol `visitor` | 403 |
| POST con rol `admin` | 201 |
| PUT y DELETE con rol `admin` | 200 |
| GET sin sesión | 200 |

Manuales (Postman): primero `POST /api/auth/login`, luego la petición protegida con **Authorization → Bearer Token**.

| Caso | Resultado | Evidencia |
|------|-----------|-----------|
| Login como administrador | Entra y ve las acciones de administración | ![admin](docs/evidencias/react-login-admin.png) |
| Login como visitor | Entra y solo consulta | ![visitor](docs/evidencias/react-login-visitor.png) |
| Login con credenciales incorrectas | Mensaje de error | ![error](docs/evidencias/react-login-error.png) |

### Despliegue en dos servicios

El frontend y el backend se despliegan por separado en Render:

| Servicio | Tipo | Root Directory | Build | Start / Publish |
|---|---|---|---|---|
| catalogo-pern-api | Web Service | `backend` | `npm install` | `npm start` |
| catalogo-pern-web | Static Site | `frontend` | `npm install && npm run build` | Publish: `dist` |

Variables en Render: `DATABASE_URL`, `JWT_SECRET` y `FRONTEND_URL` en el API; `VITE_API_URL` en el Static Site.
Regla de rewrite en el Static Site: `/*` → `/index.html` (Rewrite).
Evidencias: `docs/evidencias/cor05-*.png`.