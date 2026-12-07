# Arquitectura del Catálogo PERN

Aplicación para consultar, crear, editar y eliminar productos. Se despliega en **dos servicios independientes** en Render (frontend y API) y usa PostgreSQL en Neon como base de datos, accedida mediante el ORM **Drizzle**.

![Arquitectura del Catálogo PERN](arquitectura.png)

## Componentes

| Capa | Servicio | Tecnología | Responsabilidad |
|---|---|---|---|
| Presentación | Render · Static Site `catalogo-pern-web` | React, Vite, React Router | Muestra el catálogo y los formularios. Guarda la sesión (`auth.js`) y envía el token en `Authorization: Bearer`. |
| API | Render · Web Service `catalogo-pern-api` | Node.js, Express | Recibe peticiones, valida con Zod, comprueba sesión y rol, y responde JSON con el código HTTP. |
| Acceso a datos | Dentro de la API | Drizzle ORM + `@neondatabase/serverless` | Define el esquema de `products` y `users` y ejecuta las consultas. Los controladores no escriben SQL. |
| Datos | Neon | PostgreSQL | Persiste los datos y aplica las restricciones del esquema (`price > 0`, campos NOT NULL, correo único). |

## Capas del backend y dónde viven

| Capa | Archivo | Función |
|---|---|---|
| Servidor | `src/server.js` | Aplica `cors` (solo el origen de `FRONTEND_URL`), `helmet`, `morgan` y `express.json`, y monta las rutas. |
| Rutas | `src/Rutas/Rutas_productos.js`, `Rutas_aut.js` | Definen los endpoints y qué middlewares usa cada uno. |
| Middlewares | `src/Middleware/autorizacion.js` | `verificarSesion` comprueba el token JWT (401). `soloAdmin` comprueba que el rol sea `admin` (403). |
| Validación | `src/validaciones/producto.schema.js`, `login.schema.js` | Esquemas Zod. Una entrada inválida devuelve 400. |
| Controladores | `src/Controladores/CTRL_productos.js`, `CTRL_aut.js` | Ejecutan la operación y arman la respuesta. El login compara el hash con `bcryptjs` y firma el token con `jsonwebtoken` (dura 1 hora). |
| ORM | `src/Modelos/esquema.js`, `src/Configuracion/Base_de_datos.js` | Tablas `products` y `users` en Drizzle y conexión a Neon. |
| Datos de prueba | `scripts/seed-users.js` | Crea los usuarios ficticios (un administrador y un visitante). |

## Capas del frontend

| Archivo | Función |
|---|---|
| `src/main.jsx` | Rutas de la aplicación: `/` (catálogo), `/products/:id` (detalle y edición) y `/login`. |
| `src/App.jsx`, `ProductPage.jsx`, `ProductForm.jsx` | Catálogo, detalle y formulario. Las acciones de crear, editar y eliminar solo se muestran con rol `admin`. |
| `src/LoginPage.jsx` | Inicio de sesión contra `POST /api/auth/login`. |
| `src/auth.js` | Guarda y borra la sesión en el navegador y arma el encabezado `Authorization: Bearer`. |

## Endpoints y quién puede usarlos

| Método | Ruta | Acceso | Respuestas |
|---|---|---|---|
| GET | `/api/products` | Público | 200 |
| GET | `/api/products/:id` | Público | 200 / 404 |
| POST | `/api/products` | Solo admin | 201 / 400 / 401 / 403 |
| PUT | `/api/products/:id` | Solo admin | 200 / 400 / 401 / 403 / 404 |
| DELETE | `/api/products/:id` | Solo admin | 200 / 401 / 403 / 404 |
| POST | `/api/auth/login` | Público | 200 / 400 / 401 |

## Flujo: inicio de sesión

```mermaid
sequenceDiagram
    participant R as React (LoginPage)
    participant E as Express
    participant Z as Zod
    participant D as Drizzle + Neon

    R->>E: POST /api/auth/login { email, password }
    E->>Z: valida el cuerpo
    alt Datos inválidos
        Z-->>R: 400
    else Datos válidos
        E->>D: busca el usuario por correo
        alt Usuario no existe o contraseña incorrecta (bcrypt)
            E-->>R: 401
        else Credenciales correctas
            E-->>R: 200 { token (JWT, 1 h), user }
            R->>R: auth.js guarda la sesión
        end
    end
```

## Flujo: eliminar un producto (operación protegida)

```mermaid
sequenceDiagram
    participant R as React
    participant M as Express + middlewares
    participant C as Controlador
    participant D as Drizzle + Neon

    R->>M: DELETE /api/products/5 + Bearer token
    M->>M: verificarSesion
    alt Token ausente, inválido o expirado
        M-->>R: 401
    else Token válido
        M->>M: soloAdmin
        alt Rol visitor
            M-->>R: 403
        else Rol admin
            M->>C: deleteProduct
            C->>D: delete from products where id = 5
            alt No existía
                C-->>R: 404
            else Eliminado
                C-->>R: 200 { success: true, data }
            end
        end
    end
```

## Variables de entorno por servicio

| Servicio | Variable | Propósito |
|---|---|---|
| API | `DATABASE_URL` | Conexión a Neon (la usa Drizzle) |
| API | `JWT_SECRET` | Firma de los tokens de sesión |
| API | `FRONTEND_URL` | Origen permitido por CORS |
| Frontend | `VITE_API_URL` | URL de la API (se incorpora al compilar) |