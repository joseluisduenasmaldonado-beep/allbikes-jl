# All Bikes JL

Aplicación web para un taller de bicicletas en Santa Rosa de Viterbo (Boyacá):
página pública con catálogo de servicios, **reserva de citas** y **formulario de contacto**,
y un **panel de administración** para gestionar reservas, clientes, bicicletas y órdenes de trabajo.

Proyecto del programa ADSO (Análisis y Desarrollo de Software).

**[Probar la demostración](https://joseluisduenasmaldonado-beep.github.io/allbikes-jl/)**: página y panel con datos
de ejemplo, sin instalar nada ni registrarse. Con **Pruébalo con tu negocio** se ve con otro nombre y otro color.

![Portada de All Bikes JL con la ilustración de una bicicleta en el páramo](docs/capturas/portada.png)

![Formulario de reserva con el tiquete que suma los servicios elegidos](docs/capturas/reserva.png)

| Panel: lo que hay que atender hoy | La misma demostración con otro negocio |
|---|---|
| ![Resumen del día con citas, reservas por confirmar y órdenes](docs/capturas/panel.png) | ![La portada con otro nombre, otra ciudad y color verde](docs/capturas/tu-negocio.png) |

| Servicios con precio, duración y la pieza que se atiende | En celular |
|---|---|
| ![Lista de servicios](docs/capturas/servicios.png) | <img src="docs/capturas/celular.png" alt="La portada en un celular" width="240"> |

## Tecnologías

| Capa | Tecnología |
|---|---|
| Frontend | Angular 22 (standalone, signals, formularios reactivos), TypeScript, Vitest |
| Backend | Node.js, Express 5, mysql2, Jest + Supertest, ESLint |
| Base de datos | MySQL 8 |
| CI | GitHub Actions |

## Estructura

```
allbikes-jl/
├── backend/          API REST (Express)
│   ├── src/          routes → controllers → repositories, con validators y middlewares
│   ├── scripts/      migraciones y usuarios del panel
│   └── tests/        pruebas de API, sesión, seguridad y validadores
├── frontend/         Angular
│   ├── src/negocio/  ficha del negocio: nombre, colores, servicios y contacto
│   ├── src/demo/     demostración: responde como la API con datos en el navegador
│   ├── src/app/      core/ (servicios, sesión), features/ (inicio, reservas, contacto, admin), shared/
│   └── scripts/      valida la ficha, comprueba la compilación y prepara la demostración
├── database/         schema.sql, seed.sql y migrations/
└── docs/             arquitectura, decisiones, instalación para clientes y capturas
```

El detalle de cada capa y el porqué de las decisiones están en [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md).

## Requisitos

- Node.js 22.18 o superior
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
npm run usuarios -- crear   # primer usuario del panel de administración
npm run dev                 # http://localhost:3000
```

### Panel de administración

La página pública es `/`; el panel del taller está en `/admin` (resumen del día, reservas, mensajes, clientes,
bicicletas, órdenes de trabajo y "Mi cuenta"). Para entrar hacen falta `JWT_SECRET` en `.env` y un usuario.
Nadie puede registrarse desde la web: los usuarios se administran desde la terminal.

```bash
npm run usuarios -- crear                 # pide nombre, correo y contraseña (no se ve al escribir)
npm run usuarios -- listar
npm run usuarios -- clave <correo>        # contraseña nueva; cierra sus sesiones abiertas
npm run usuarios -- desactivar <correo>   # ya no puede entrar; cierra sus sesiones
npm run usuarios -- activar <correo>
npm run usuarios -- accesos               # últimos intentos de inicio de sesión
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

### Demostración

```bash
cd frontend
npm run start:demo          # http://localhost:4200/allbikes-jl/ (no necesita backend ni MySQL)
npm run build:demo          # dist/demo/browser, lo que se publica en GitHub Pages
```

GitHub Actions la publica cuando cambia `main` y todas las pruebas pasan.

## Seguridad

- Cabeceras con [helmet](https://helmetjs.github.io/): Content-Security-Policy (solo recursos propios
  y el mapa de Google), `X-Frame-Options`, `nosniff`, HSTS; no se anuncia `X-Powered-By`.
- Cuerpos JSON de máximo 20 kB (`413` si se superan).
- Rate limit en `POST /api/reservas` y `POST /api/contacto`: cada formulario tiene su propio contador
  por IP (`429` al superarlo).
- Validación de todos los datos de entrada y SQL solo con placeholders `?`.
- Los errores 5xx nunca exponen detalles internos.
- Panel con usuarios y contraseña: bcrypt (costo 12), mínimo 12 caracteres, sesión JWT de 8 horas,
  freno a los intentos fallidos por IP y registro de cada intento. Cambiar la contraseña o desactivar a un
  usuario cierra sus sesiones al instante. Sin `JWT_SECRET` la gestión queda deshabilitada.
- El servidor escucha solo en `127.0.0.1` salvo que se cambie `HOST`.
- Dependabot, CodeQL y escaneo de secretos en GitHub. Detalle completo, pendientes y qué hacer ante un incidente:
  [SECURITY.md](SECURITY.md).

## Variables de entorno (backend/.env)

| Variable | Descripción | Por defecto |
|---|---|---|
| `PORT` | Puerto de la API | `3000` |
| `JWT_SECRET` | Firma las sesiones del panel (mínimo 32 caracteres; vacío = gestión deshabilitada) | — |
| `SESION_HORAS` | Duración de una sesión del panel | `8` |
| `HOST` | Interfaz donde escucha (`0.0.0.0` = toda la red, solo en un servidor con HTTPS) | `127.0.0.1` |
| `CORS_ORIGIN` | Origen permitido (frontend) | `http://localhost:4200` |
| `DB_HOST` / `DB_PORT` | Servidor MySQL | — / `3306` |
| `DB_USER` / `DB_PASSWORD` | Credenciales MySQL | — |
| `DB_NAME` | Nombre de la base | — |
| `TRUST_PROXY` | Proxies inversos delante del backend (para ver la IP real) | `0` |
| `RATE_LIMIT_FORMULARIOS` | Envíos por IP cada 15 min en cada formulario público | `10` |
| `RATE_LIMIT_INTENTOS_ADMIN` | Intentos fallidos (contraseña o sesión) por IP cada 15 min antes de bloquear | `10` |
| `RATE_LIMIT_HEALTH` | Consultas a `/api/health` por IP cada minuto | `60` |
| `DB_ALLOW_PUBLIC_KEY_RETRIEVAL` | Deja que mysql2 pida la clave pública de MySQL 8 sin TLS | solo si `DB_HOST` es local |
| `FRONTEND_DIST` | Frontend compilado que sirve el backend (relativo a `backend/`) | `../frontend/dist/frontend/browser` |

## API

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/health` | Estado del servicio y de MySQL (`503` si la base no responde) |
| POST | `/api/auth/login` | `{ email, password }` → `{ token, expira, usuario }` (`401` si no coinciden) |
| GET | `/api/auth/yo` | Usuario de la sesión |
| POST | `/api/auth/cambiar-clave` | `{ actual, nueva }` → sesión nueva; cierra las demás |
| GET | `/api/auth/accesos` | Últimos 50 intentos de inicio de sesión |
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

Son públicas solo `GET /api/health`, `POST /api/auth/login`, `POST /api/reservas` y `POST /api/contacto`.
Todas las demás exigen `Authorization: Bearer <token>` con el token del login (`401` sin sesión o si caducó,
`503` si el servidor no tiene `JWT_SECRET`).

Los errores responden `{ "error": "mensaje" }` con el código HTTP correspondiente.

## Pruebas y calidad

```bash
cd backend  && npm test && npm run lint    # Jest + Supertest (sin base de datos: MySQL se simula)
cd frontend && npm test && npm run build   # Vitest y pruebas de los scripts
```

GitHub Actions ejecuta ambos en cada push y pull request.

## Pendientes conocidos

- Antes de publicar en internet: HTTPS, usuario de MySQL con permisos mínimos y respaldos (ver [SECURITY.md](SECURITY.md)).
- Paginación en los listados del panel.

## Usarlo con otro negocio

El nombre, los textos, los colores, los servicios con su precio y duración, y el contacto están en un solo archivo:
[`frontend/src/negocio/ficha.ts`](frontend/src/negocio/ficha.ts).

1. Edita la ficha. Los datos opcionales que dejes vacíos no se muestran.
2. Si el negocio tiene logo o una foto propia para la portada, cópialos en `frontend/src/assets/` (máximo
   200 KB cada uno). Sin foto se usa la ilustración del proyecto, que toma el color de la marca.
3. Ejecuta `npm run build` en `frontend/`. Si algo está mal, dice qué corregir y no compila.

Los colores se ajustan solos para que el texto siempre se lea sobre el fondo claro.

Este taller es una muestra, así que `ubicacionEjemplo` dibuja un plano inventado en lugar de un mapa. Con un negocio
real, quita ese dato y pon su enlace de Google Maps en `mapaUrl`.

El recorrido completo, desde los datos que se le piden al negocio hasta las comprobaciones antes de entregar,
está en [docs/INSTALAR-CLIENTE.md](docs/INSTALAR-CLIENTE.md).

## Autor

Desarrollado por Jose DM como proyecto del programa ADSO, con apoyo de herramientas de IA.

## Licencia

Todos los derechos reservados. Puedes leer el código y ejecutarlo para evaluarlo; para usarlo en un
negocio hace falta autorización por escrito. Los detalles están en [LICENSE](LICENSE).
