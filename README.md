# HARDWARE PC

Panel de seguimiento de **stock y precios de Amazon USA** con sincronización automática.

- **Frontend:** React 18 + Vite + TypeScript (dashboard, búsqueda, filtros, historial de precios).
- **Backend:** Node.js + Express + TypeScript, API REST + scheduler con node-cron.
- **Base de datos:** PostgreSQL 16 (Docker Compose) con Prisma ORM.
- **Datos de Amazon:** capa de providers intercambiables (`demo`, `keepa`, `rainforest`).

## Características

- **Catálogo demo de 138 productos de hardware** en 13 categorías (GPUs, CPUs, RAM, SSD, placas, fuentes, gabinetes, refrigeración, monitores, laptops, mouse, teclados y headsets), con fotos reales.
- **Búsqueda** por nombre, marca, categoría o ASIN, filtros por stock y **chips de categoría** con contadores.
- **Cuentas de usuario:** registro con nombre, usuario, correo y contraseña; inicio de sesión con usuario o correo; **recuperación de contraseña** con token de 30 minutos; edición de perfil, cambio de contraseña y cierre de sesión. Sesión persistente con JWT.
- Seguimiento de productos por **ASIN o URL** de Amazon.
- **Sincronización automática** cada 5 minutos (cron configurable) y botón de sincronización manual.
- **Historial de precios** por producto; se guarda un snapshot solo cuando cambia el precio o el stock.
- Bloqueo anti-solape: nunca corren dos sincronizaciones a la vez; cada ejecución queda registrada (`SyncRun`).
- **Modo demo** funcional sin API keys: datos deterministas por ASIN con precios que evolucionan con el tiempo.
- **Carrito y pedidos:** añade productos al pedido, ajusta cantidades y envía una solicitud con **nombre, correo y nota**; queda registrada en PostgreSQL con estado (pendiente, confirmado, enviado, cancelado).
- **Adaptadores listos para Keepa y Rainforest API** (solo agregar la key en `.env`).
- Frontend con auto-refresh cada 45 s, paginación, filtros por stock y drawer con gráfico de precios.
- **Menú de cuenta** en la cabecera: avatar con iniciales, "Mi cuenta", "Cambiar contraseña" y "Cerrar sesión"; el nombre y correo del usuario se precargan al registrar un pedido.

## Estructura del proyecto

```
.
├── docker-compose.yml          # PostgreSQL 16
├── package.json                # monorepo (npm workspaces) + scripts raíz
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Product, PriceSnapshot, SyncRun, Order, OrderItem, User
│   │   └── seed.ts             # carga inicial de ASINs de ejemplo
│   ├── .env                    # variables de entorno (ver .env.example)
│   └── src/
│       ├── config/env.ts       # validación de entorno con zod
│       ├── controllers/        # productos, pedidos, stats, sync, health, auth
│       ├── routes/             # definición de endpoints /api (incluye /api/auth)
│       ├── services/           # lógica de productos, pedidos, sync, scheduler y auth
│       ├── providers/amazon/   # interfaz + demo/keepa/rainforest (catalog.ts: los 138 productos)
│       ├── middleware/         # manejo de errores, async handler y requireAuth (JWT)
│       ├── validators/         # esquemas zod de entrada (productos, pedidos y cuentas)
│       ├── utils/              # ASIN, arrays, tiempo
│       ├── scripts/sync-once   # sincronización puntual por CLI
│       └── index.ts            # arranque + shutdown ordenado
└── frontend/
    ├── vite.config.ts          # proxy /api -> localhost:4000
    └── src/
        ├── api/client.ts       # cliente HTTP tipado (adjunta el token JWT)
        ├── components/         # Header, StatsBar, Toolbar, ProductCard, Drawer, CartDrawer,
        │                       # OrdersView, AuthModal, AccountModal, AccountMenu...
        ├── hooks/              # useDebouncedValue, useCart, useAuth (sesión persistente)
        ├── utils/format.ts     # precios, fechas, descuentos
        ├── types.ts
        └── App.tsx
```

## Requisitos

- Node.js 20 o superior
- Docker (recomendado) o un PostgreSQL local accesible por `DATABASE_URL`

## Puesta en marcha

```bash
# 1. Dependencias (todos los workspaces)
npm install

# 2. Base de datos
npm run db:up            # levanta PostgreSQL 16 en Docker (localhost:5432)

# 3. Entorno del backend: ya existe backend/.env con valores por defecto.
#    Si clonas el repo sin ese archivo:
cp backend/.env.example backend/.env

# 4. Esquema y datos iniciales
npm run db:push
npm run db:seed

# 5. Desarrollo (API en :4000, web en :5173)
npm run dev
```

Abre http://localhost:5173.

> Sin Docker: instala PostgreSQL y ajusta `DATABASE_URL` en `backend/.env`. El resto de pasos es idéntico.

## Variables de entorno (`backend/.env`)

| Variable             | Default                 | Descripción                                                |
| -------------------- | ----------------------- | ---------------------------------------------------------- |
| `DATABASE_URL`       | postgres://…/amazon_stock | Conexión PostgreSQL                                      |
| `PORT`               | `4000`                  | Puerto de la API                                           |
| `CORS_ORIGIN`        | `http://localhost:5173` | Orígenes permitidos (separados por coma)                   |
| `AMAZON_PROVIDER`    | `demo`                  | `demo`, `keepa` o `rainforest`                             |
| `KEEPA_API_KEY`      | —                       | Requerida si `AMAZON_PROVIDER=keepa`                       |
| `RAINFOREST_API_KEY` | —                       | Requerida si `AMAZON_PROVIDER=rainforest`                  |
| `SYNC_CRON`          | `*/5 * * * *`           | Frecuencia de sincronización automática (cada 5 min)       |
| `SYNC_ON_START`      | `true`                  | Sincronizar al arrancar el backend                         |
| `JWT_SECRET`         | `dev-only-secret…`      | Secreto para firmar los JWT (cámbialo en producción)       |
| `AUTH_EXPOSE_RESET_TOKEN` | `true`             | Devuelve el token de recuperación en la respuesta (sin SMTP) |

## API REST

| Método | Ruta                              | Descripción                                    |
| ------ | --------------------------------- | ---------------------------------------------- |
| GET    | `/api/health`                     | Estado de la API y provider activo             |
| GET    | `/api/stats`                      | Totales, última sincronización, provider, cron |
| GET    | `/api/products`                   | Lista paginada (`search`, `status`, `page`, `pageSize`) |
| POST   | `/api/products`                   | Seguir producto `{ "identifier": "ASIN o URL" }` |
| DELETE | `/api/products/:asin`             | Dejar de seguir                                 |
| GET    | `/api/products/:asin/history`     | Historial de precios (`limit`)                  |
| POST   | `/api/orders`                     | Registrar un pedido (ítems + datos de contacto) |
| GET    | `/api/orders`                     | Pedidos paginados con sus ítems                 |
| PATCH  | `/api/orders/:id/status`          | Cambiar estado del pedido                       |
| POST   | `/api/sync/run`                   | Disparar sincronización manual                  |
| GET    | `/api/sync/status`                | Última ejecución y si hay una en curso          |
| POST   | `/api/auth/register`              | Crear cuenta (nombre, usuario, correo, clave)   |
| POST   | `/api/auth/login`                 | Iniciar sesión con usuario o correo             |
| GET    | `/api/auth/me`                    | Perfil del usuario autenticado (Bearer token)   |
| PATCH  | `/api/auth/me`                    | Actualizar nombre o correo                      |
| POST   | `/api/auth/change-password`       | Cambiar contraseña (requiere la actual)         |
| POST   | `/api/auth/forgot-password`       | Solicitar token de recuperación (30 min)        |
| POST   | `/api/auth/reset-password`        | Restablecer la contraseña con el token          |

Ejemplos:

```bash
curl -X POST http://localhost:4000/api/products \
  -H "Content-Type: application/json" \
  -d '{"identifier":"https://www.amazon.com/dp/B08N5WRWNW"}'

curl -X POST http://localhost:4000/api/sync/run
```

## Pedidos

1. Cada producto del catálogo tiene el botón **Añadir al pedido**; el carrito se guarda en el navegador (`localStorage`).
2. Al confirmar, indicas **nombre, correo y una nota opcional**. El servidor valida el stock y recalcula los precios desde la base de datos (nunca confía en el cliente) y registra `Order` + `OrderItem`.
3. La pestaña **Pedidos** muestra el historial y permite cambiar el estado: pendiente, confirmado, enviado o cancelado.

El pedido es una **solicitud registrada en tu panel**: no compra en Amazon ni procesa pagos.

Ejemplo:

```bash
curl -X POST http://localhost:4000/api/orders \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Ana","customerEmail":"ana@example.com","note":"Entregar en oficina","items":[{"asin":"B08DF1F5F8","quantity":2}]}'
```

## Cuentas de usuario

1. En la cabecera, **Iniciar sesión** abre el modal con tres pestañas: **Entrar**, **Crear cuenta** y **Olvidé mi clave**.
2. El registro pide nombre, usuario (3–24 caracteres: letras, números, `.`, `-` o `_`), correo y contraseña (mínimo 8). La contraseña se guarda con **bcrypt**.
3. Al iniciar sesión se entrega un **JWT** (7 días) que el frontend guarda y adjunta como `Authorization: Bearer …`; al recargar, la sesión se restaura consultando `/api/auth/me`.
4. El menú de la cuenta (avatar con iniciales) permite **Mi cuenta** (editar nombre y correo), **Cambiar contraseña** y **Cerrar sesión**.
5. **Olvidé mi clave** genera un token aleatorio válido 30 minutos (guardado como hash SHA-256 en la base). Como el entorno de desarrollo no tiene SMTP, con `AUTH_EXPOSE_RESET_TOKEN=true` el token se devuelve en la respuesta y el modal ofrece continuar al restablecimiento; en producción desactívalo y envía el enlace por correo desde tu proveedor.
6. Si el token expira o es revocado, la API responde 401 y el frontend cierra la sesión y vuelve a pedir credenciales.

```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Ana","username":"ana","email":"ana@example.com","password":"clave12345"}'
```

## Cómo funciona la sincronización

1. `scheduler.service` dispara `sync.service` según `SYNC_CRON` (o manualmente vía API/CLI).
2. El provider consulta los ASINs seguidos y devuelve un snapshot (precio, stock, rating, etc.).
3. Cada producto se actualiza con `lastSyncedAt`; si el precio o el stock cambiaron, se inserta un `PriceSnapshot`.
4. La ejecución se registra en `SyncRun` (estado, productos revisados/actualizados, errores).
5. El frontend refresca cada 45 s para reflejar el stock vigente.

## Datos reales de Amazon

- **Demo (por defecto):** sin claves; ideal para desarrollo y demos. El catálogo (138 productos, `backend/src/providers/amazon/catalog.ts`) usa fotos de referencia en `frontend/public/images/products/` (las imágenes y marcas pertenecen a sus respectivos propietarios y aquí solo ilustran el catálogo de ejemplo).
- **Rainforest API:** compra de key en <https://www.rainforestapi.com/> → `AMAZON_PROVIDER=rainforest` y `RAINFOREST_API_KEY=…`.
- **Keepa:** key en <https://keepa.com/#!api> → `AMAZON_PROVIDER=keepa` y `KEEPA_API_KEY=…`.

El **scraping directo de Amazon no está incluido** porque viola sus términos de uso y se rompe con frecuencia; además la *Product Advertising API* oficial exige una cuenta de Amazon Associates con ventas calificadas. Los adaptadores hacen un mapeo base: ajusta los campos según el plan contratado de tu proveedor.

## Scripts útiles

| Comando             | Descripción                                        |
| ------------------- | -------------------------------------------------- |
| `npm run dev`       | API + frontend en modo desarrollo                  |
| `npm run build`     | Compila backend (tsc) y frontend (vite)            |
| `npm start`         | Sirve la API compilada (y la SPA si existe `frontend/dist`) |
| `npm run db:up`     | Levanta PostgreSQL con Docker Compose              |
| `npm run db:push`   | Aplica el schema Prisma a la base                  |
| `npm run db:seed`   | Carga los ASINs de ejemplo (editable en `prisma/seed.ts`) |
| `npm run sync`      | Ejecuta una sincronización puntual por consola     |

## Despliegue

```bash
npm run build
NODE_ENV=production npm start
```

Con `NODE_ENV=production` el backend sirve `frontend/dist` en el mismo puerto (`:4000`), así que solo necesitas exponer la API y PostgreSQL.
