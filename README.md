# All Bikes JL

Aplicación web para un taller de bicicletas en Santa Rosa de Viterbo (Boyacá):
página pública con catálogo de servicios, **reserva de citas** y **formulario de contacto**,
y una API REST para la **gestión del taller** (clientes, bicicletas y órdenes de trabajo).

Proyecto del programa ADSO (Análisis y Desarrollo de Software).

## Tecnologías

| Capa | Tecnología |
|---|---|
| Frontend | Angular 22 (standalone, signals, formularios reactivos), TypeScript, Vitest |
| Backend | Node.js, Express 4, mysql2, Jest + Supertest, ESLint |
| Base de datos | MySQL 8 |
| CI | GitHub Actions |

## Estructura

```
allbikes-jl/
├── backend/                 API REST (Express)
│   ├── src/
│   │   ├── config/          variables de entorno
│   │   ├── db/              pool de conexiones MySQL
│   │   ├── routes/          URL → controlador
│   │   ├── controllers/     capa HTTP: valida la petición y arma la respuesta
│   │   ├── repositories/    acceso a datos (SQL)
│   │   ├── validators/      reglas de validación por recurso
│   │   ├── middlewares/     errores, 404, async
│   │   ├── utils/
│   │   ├── app.js           aplicación Express (sin abrir puerto, para pruebas)
│   │   └── server.js        punto de entrada
│   ├── scripts/             run-sql.js (ejecuta un .sql) y migrar.js (migraciones con registro)
│   └── tests/               pruebas de API y validadores
├── frontend/                Angular
│   └── src/app/
│       ├── core/            modelos, servicios HTTP y datos compartidos
│       └── features/        reservas/, contacto/
└── database/
    ├── schema.sql           esquema completo (instalación nueva)
    ├── seed.sql             datos de ejemplo
    └── migrations/          cambios sobre bases existentes
```

**Flujo de una petición:** `routes` → `controllers` (validación + HTTP) → `repositories` (SQL) → MySQL.
Los errores se lanzan como `AppError` y un único middleware los convierte en JSON; los errores de
MySQL conocidos (clave foránea, duplicado…) se traducen a 400/409 y los internos nunca exponen detalles.

## Requisitos

- Node.js 22 o superior
- MySQL 8

## Instalación

```bash
git clone https://github.com/joseluisduenasmaldonado-beep/allbikes-jl.git
cd allbikes-jl
```

### 1. Backend y base de datos

```bash
cd backend
cp .env.example .env        # en Windows: copy .env.example .env
# edita .env con tu usuario y contraseña de MySQL
npm install
npm run db:schema           # crea la base y las tablas (y marca las migraciones como aplicadas)
npm run db:seed             # (opcional) datos de ejemplo
npm run dev                 # http://localhost:3000
```

### Migraciones

Cada cambio de esquema es un archivo `database/migrations/NNN_descripcion.sql`. El backend anota
las que ya se aplicaron en la tabla `migraciones`, así que ninguna se ejecuta dos veces:

```bash
npm run db:migrate:estado            # lista aplicadas y pendientes
npm run db:migrate                   # aplica las pendientes, en orden (haz un respaldo antes)
npm run db:migrate -- --marcar 001   # registra una ya aplicada a mano, sin ejecutarla
```

> ¿Ya tenías la base con la versión anterior (servicios en columna JSON)? En lugar de `db:schema`,
> haz un respaldo y ejecuta `npm run db:migrate`.

### 2. Frontend

```bash
cd frontend
npm install
npm start                   # http://localhost:4200 (desarrollo, habla con la API en :3000)
```

### 3. Modo producción en local (todo en un solo puerto)

El backend sirve el frontend compilado y la API queda bajo `/api` en el mismo dominio,
igual que en un despliegue real:

```bash
cd frontend && npm run build
cd ../backend && npm start   # http://localhost:3000 (página + API)
```

Al arrancar, el backend comprueba la conexión a MySQL y, si falla, explica la causa
(servicio apagado, credenciales, base inexistente, puerto ocupado) en lugar de quedarse a medias.

## Seguridad

- Cabeceras con [helmet](https://helmetjs.github.io/): Content-Security-Policy (solo recursos propios
  y el mapa de Google), `X-Frame-Options`, `nosniff`, HSTS; no se anuncia `X-Powered-By`.
- Cuerpos JSON de máximo 20 kB (`413` si se superan).
- Rate limit en `POST /api/reservas` y `POST /api/contacto`: cada formulario tiene su propio contador
  por IP (`429` al superarlo).
- Validación de todos los datos de entrada y SQL solo con placeholders `?`.
- Los errores 5xx nunca exponen detalles internos.
- Las rutas de gestión exigen la clave `ADMIN_TOKEN` (`Authorization: Bearer …`); sin ella configurada, la gestión
  queda deshabilitada. En la página, "Ver reservas" pide esa clave y la guarda solo en memoria.
- El servidor escucha solo en `127.0.0.1` salvo que se cambie `HOST`.
- Dependabot, CodeQL y escaneo de secretos en GitHub. Detalle completo, pendientes y qué hacer ante un incidente:
  [SECURITY.md](SECURITY.md).

## Variables de entorno (backend/.env)

| Variable | Descripción | Por defecto |
|---|---|---|
| `PORT` | Puerto de la API | `3000` |
| `ADMIN_TOKEN` | Clave de las rutas de gestión (mínimo 32 caracteres; vacía = gestión deshabilitada) | — |
| `HOST` | Interfaz donde escucha (`0.0.0.0` = toda la red, solo en un servidor con HTTPS) | `127.0.0.1` |
| `CORS_ORIGIN` | Origen permitido (frontend) | `http://localhost:4200` |
| `DB_HOST` / `DB_PORT` | Servidor MySQL | — / `3306` |
| `DB_USER` / `DB_PASSWORD` | Credenciales MySQL | — |
| `DB_NAME` | Nombre de la base | — |
| `TRUST_PROXY` | Proxies inversos delante del backend (para ver la IP real) | `0` |
| `RATE_LIMIT_FORMULARIOS` | Envíos por IP cada 15 min en cada formulario público | `10` |
| `RATE_LIMIT_INTENTOS_ADMIN` | Claves incorrectas por IP cada 15 min antes de bloquear | `10` |
| `RATE_LIMIT_HEALTH` | Consultas a `/api/health` por IP cada minuto | `60` |
| `FRONTEND_DIST` | Frontend compilado que sirve el backend (relativo a `backend/`) | `../frontend/dist/frontend/browser` |

## API

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/health` | Estado del servicio y de MySQL (`503` si la base no responde) |
| GET · POST | `/api/reservas` | Listar · crear reserva (con servicios) |
| PATCH | `/api/reservas/:id/estado` | `pendiente`, `confirmada`, `completada`, `cancelada` |
| DELETE | `/api/reservas/:id` | Eliminar reserva |
| GET · POST | `/api/contacto` | Listar · enviar mensaje |
| GET · POST | `/api/clientes` | Listar · crear |
| GET · PUT · DELETE | `/api/clientes/:id` | Ver · actualizar · eliminar (409 si tiene bicicletas) |
| GET · POST | `/api/bicicletas` | Listar (con nombre del cliente) · crear |
| GET · PUT · DELETE | `/api/bicicletas/:id` | Ver · actualizar · eliminar (409 si tiene órdenes) |
| GET · POST | `/api/ordenes` | Listar (con bicicleta y cliente) · crear |
| GET · DELETE | `/api/ordenes/:id` | Ver · eliminar |
| PATCH | `/api/ordenes/:id/estado` | `recibida`, `en_proceso`, `lista`, `entregada` (registra fecha de entrega) |

Son públicas solo `GET /api/health`, `POST /api/reservas` y `POST /api/contacto`. Todas las demás exigen
`Authorization: Bearer <ADMIN_TOKEN>` (`401` sin clave o con una incorrecta, `503` si el servidor no tiene clave).

Los errores responden `{ "error": "mensaje" }` con el código HTTP correspondiente.

## Pruebas y calidad

```bash
cd backend  && npm test && npm run lint    # Jest + Supertest (sin base de datos: MySQL se simula)
cd frontend && npm test && npm run build   # Vitest
```

GitHub Actions ejecuta ambos en cada push y pull request.

## Pendientes conocidos

- **Usuarios con contraseña:** hoy la gestión se protege con una sola clave compartida (`ADMIN_TOKEN`).
  Antes de publicar en internet: usuarios con bcrypt + sesiones/JWT y HTTPS (ver [SECURITY.md](SECURITY.md)).
- Pantallas de Angular para la gestión del taller (la API ya existe).

## Licencia

[MIT](LICENSE)
