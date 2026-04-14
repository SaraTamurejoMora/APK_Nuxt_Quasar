# Documentación del proyecto Quasar - Tienda de Pop Mart

## 1. Descripción general

Este proyecto es una aplicación de tienda de productos de Pop Mart construida con Quasar Framework y Vue 3. Su objetivo principal es mostrar un catálogo de productos, permitir búsquedas, filtrar y ordenar resultados, y habilitar la creación, edición y eliminación de productos para usuarios autenticados.

## 2. Estructura de rutas

Las rutas principales del proyecto están definidas en `src/router/routes.ts`.

- `/` → `HomePage.vue`
- `/register` → `RegisterPage.vue`
- `/login` → `LoginPage.vue`
- `/:catchAll(.*)*` → `ErrorNotFound.vue`

El layout principal de la aplicación se gestiona en `src/layouts/MainLayout.vue`.

## 3. Endpoints utilizados por el frontend

La aplicación consume varios endpoints desde el front-end usando Axios en `src/boot/axios.ts`.

### Configuración de Axios

- `baseURL: '/'`
- `withCredentials: true`

Esto permite que las peticiones useen cookies o credenciales de sesión cuando el backend las envía.

### Endpoints de autenticación

- `POST /auth/login`
  - Cuerpo: `{ email, password }`
  - Usa `useAuthStore().login(...)`

- `POST /auth/register`
  - Cuerpo: `{ name, email, password }`
  - Usa `useAuthStore().register(...)`

- `POST /auth/logout`
  - Usado para cerrar sesión desde `useAuthStore().logout()`.

- `GET /api/session`
  - Devuelve datos del usuario autenticado.
  - Usado en `useAuthStore().fetchSession()`.

### Endpoints de productos

- `GET /api/products`
  - Query params opcionales:
    - `q` → búsqueda por texto
    - `type` → filtro por tipo
    - `sort` → orden: `newest`, `priceAsc`, `priceDesc`
  - Usado en `HomePage.vue` para cargar el listado.

- `POST /api/products`
  - Cuerpo: `{ title, price, description, collection, type, imageUrl }`
  - Usado para crear un nuevo producto.

- `PUT /api/products/:id`
  - Cuerpo: `{ title, price, description, collection, type, imageUrl }`
  - Usado para actualizar un producto existente.

- `DELETE /api/products/:id`
  - Usado para eliminar un producto.

## 4. Autenticación

El estado de autenticación se maneja con Pinia en `src/stores/auth.ts`.

### Estado del store

- `user`: información del usuario o null.
- `loggedIn`: booleano que indica si hay sesión activa.
- `loading`: controla el estado de carga.

### Acciones principales

- `fetchSession()`
  - Solicita `GET /api/session`.
  - Actualiza `user` y `loggedIn`.

- `login(email, password)`
  - Llama a `POST /auth/login`.
  - Luego recarga la sesión con `fetchSession()`.

- `register(name, email, password)`
  - Llama a `POST /auth/register`.
  - Luego recarga la sesión con `fetchSession()`.

- `logout()`
  - Llama a `POST /auth/logout`.
  - Limpia `user` y `loggedIn`.

### Flujo de login/register

- Las páginas `LoginPage.vue` y `RegisterPage.vue` usan `useAuthStore()`.
- Al enviar el formulario, el store realiza la petición correspondiente.
- Después, se redirige a `/`.
- El layout principal (`MainLayout.vue`) llama a `fetchSession()` en `onMounted()` para mantener el estado del usuario.

## 5. Middleware y protección de rutas

En este proyecto no hay un middleware explícito de Vue Router ni guardias globales declarados.

La protección está basada en:

- `useAuthStore().loggedIn` para mostrar/ocultar secciones de UI.
- El listado de productos no restringe la vista, pero la creación/edición/eliminación aparece solo si el usuario está autenticado.

Si deseas agregar protección de rutas, el lugar natural sería `src/router/index.ts` con `Router.beforeEach(...)`.

## 6. Componentes Quasar usados

Los componentes de Quasar más importantes utilizados en el proyecto son:

### Layout y navegación

- `QLayout`
- `QHeader`
- `QToolbar`
- `QToolbarTitle`
- `QDrawer`
- `QPageContainer`
- `QPage`
- `QList`
- `QItem`
- `QItemSection`
- `QItemLabel`
- `QSeparator`

### Formularios y tarjetas

- `QCard`
- `QCardSection`
- `QForm`
- `QInput`
- `QSelect`
- `QBtn`
- `QIcon`

### Feedback / utilidades

- `Notify.create(...)` para mensajes emergentes.

### Clases de estilo Quasar usadas

- `q-pa-md`, `q-mb-md`, `q-gutter-md`, `q-col-gutter-md`, `q-mt-md`, `q-gutter-sm`
- `row`, `col-12`, `col-md-6`, `flex`, `flex-center`, `no-wrap`, `items-center`, `justify-evenly`
- `bg-red-14`, `text-h4`, `text-h5`, `text-h6`, `text-subtitle1`, `text-body2`, `text-grey-7`

## 7. Páginas principales

### `HomePage.vue`

- Vista principal de la tienda.
- Contiene filtros de búsqueda y orden.
- Lista productos.
- Permite crear nuevos productos si el usuario está autenticado.
- Permite editar/eliminar productos cuando `loggedIn` es true.

### `RegisterPage.vue`

- Formulario de registro.
- Valida nombre, email y password.
- Redirige al inicio después de registrarse correctamente.

### `LoginPage.vue`

- Formulario de login.
- Valida email y contraseña.
- Redirige al inicio después de iniciar sesión.

### `MainLayout.vue`

- Barra superior con menú y botón de logout.
- Drawer lateral con navegación.
- Muestra información básica del usuario autenticado.

## 8. Notas importantes

- La aplicación no incluye el backend completo en este repositorio; el front asume que existen los endpoints listados.
- La autenticación está diseñada con cookies/credenciales (`withCredentials: true`).
- El control de acceso en la UI está presente, pero la seguridad real debe implementarse también en el backend.

---

### Cómo usar esta documentación

- Revisa `src/stores/auth.ts` para entender el flujo de sesión.
- Revisa `src/pages/HomePage.vue` para los casos de uso de productos.
- Revisa `src/layouts/MainLayout.vue` para ver cómo se muestra la navegación y el estado de usuario.
- Revisa `src/boot/axios.ts` para el punto de entrada de las peticiones HTTP.
