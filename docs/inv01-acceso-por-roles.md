# INV01 · Acceso por roles

Propuesta de inicio de sesión y matriz de permisos para el Catálogo PERN.
Issue: #7

## Roles

| Rol | Descripción |
|---|---|
| **Visitante** | Cualquier persona que entra al catálogo. No necesita iniciar sesión. Solo consulta productos. |
| **Administrador** | Usuario registrado con rol `admin`. Inicia sesión y puede crear, editar y eliminar productos. |

## Flujo de inicio de sesión

```mermaid
flowchart TD
    A[Usuario abre el catálogo] --> B{¿Quiere crear, editar o eliminar?}
    B -- No --> C[Consulta productos como visitante<br/>GET /api/products]
    B -- Sí --> D[Pantalla de login<br/>correo y contraseña]
    D --> E[POST /api/auth/login]
    E --> F{¿Credenciales correctas?}
    F -- No --> G[Mensaje: correo o contraseña incorrectos<br/>401]
    G --> D
    F -- Sí --> H[El servidor genera un token con id y rol]
    H --> I[React guarda el token y lo envía<br/>en Authorization: Bearer token]
    I --> J{¿El rol es admin?}
    J -- Sí --> K[Puede usar POST, PUT y DELETE]
    J -- No --> L[Acceso denegado<br/>403]
    K --> M[Cerrar sesión: se borra el token]
    M --> C
```

### Pasos del flujo

1. El usuario entra al catálogo y ve la lista de productos sin iniciar sesión (visitante).
2. Si quiere administrar el catálogo, pulsa **Iniciar sesión** y escribe correo y contraseña.
3. React envía los datos a `POST /api/auth/login`.
4. El servidor busca al usuario y compara la contraseña con el hash guardado (bcrypt).
5. Si los datos son incorrectos, responde **401** y se muestra un mensaje genérico (sin decir cuál dato falló).
6. Si son correctos, responde con un token (JWT) que incluye el `id` y el `rol` del usuario, con expiración.
7. React envía ese token en el encabezado `Authorization: Bearer <token>` en cada petición de crear, editar o eliminar.
8. Si el usuario tiene sesión pero su rol no es `admin`, el servidor responde **403**.
9. Al cerrar sesión, React borra el token y el usuario vuelve a ser visitante.

## Matriz de permisos

| Acción | Endpoint | Visitante (sin sesión) | Administrador |
|---|---|:---:|:---:|
| Ver lista de productos | `GET /api/products` | ✅ | ✅ |
| Ver un producto | `GET /api/products/:id` | ✅ | ✅ |
| Crear producto | `POST /api/products` | ❌ (401) | ✅ |
| Editar producto | `PUT /api/products/:id` | ❌ (401) | ✅ |
| Eliminar producto | `DELETE /api/products/:id` | ❌ (401) | ✅ |

> Un usuario con sesión iniciada pero sin rol `admin` que intente crear, editar o eliminar recibe **403**.

## Referencias

- Proyecto PERN de Fazt (referencia de autenticación)
- OWASP Authentication Cheat Sheet