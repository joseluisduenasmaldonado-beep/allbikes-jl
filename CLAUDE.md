# All Bikes JL — guía para Claude Code

App web para un taller de bicicletas (proyecto ADSO). Monorepo con `backend/` (Express + MySQL),
`frontend/` (Angular 22) y `database/` (SQL). Idioma del código, comentarios, mensajes y commits: **español**.

## Comandos

```bash
# Backend (desde backend/)
npm run dev            # API en http://localhost:3000 (nodemon)
npm test               # Jest + Supertest, MySQL simulado: no necesita base de datos
npm run lint           # ESLint 10 (flat config)
npm run db:schema      # crea la base DB_NAME y las tablas y marca las migraciones como aplicadas
npm run db:seed        # datos de ejemplo
npm run db:migrate          # aplica las migraciones pendientes (registro en la tabla `migraciones`)
npm run db:migrate:estado   # lista aplicadas y pendientes
npm run db:migrate -- --marcar NNN   # registra sin ejecutar (bases migradas a mano)
npm run usuarios -- crear|listar|clave|desactivar|activar|accesos   # usuarios del panel

# Frontend (desde frontend/)
npm start              # http://localhost:4200
npm run build          # producción (usa environment.prod.ts)
npm test               # Vitest vía ng test, sin watch
```

Antes de dar algo por terminado: `npm test` + `npm run lint` en backend y `npm run build` + `npm test` en frontend.
La CI (`.github/workflows/ci.yml`) ejecuta exactamente eso con Node 22.

## Arquitectura del backend

`routes/` → `controllers/` → `repositories/` → MySQL, con `validators/` por recurso.

- **routes/**: solo conectan URL con controlador, envolviendo cada handler con `asyncHandler`. Express 5 ya pasa los errores async al manejador; se mantiene por claridad.
- **controllers/**: validan (`assertValid(validarX(req.body))`), normalizan (`trim`, `optionalTrim`, `parseId`) y responden. Para errores lanzan `AppError.badRequest/notFound`, nunca `res.status(...)` a mano.
- **repositories/**: solo SQL con placeholders `?`. Devuelven filas, `insertId` o `boolean` (fila afectada). Las transacciones viven aquí (ver `reservas.repository.create`).
- **validators/**: funciones puras que devuelven un mensaje de error o `null`. Las comunes están en `common.js`.
- **middlewares/seguridad.js**: `cabeceras` (helmet + CSP que permite el iframe de Google Maps), `limitarFormulario()` (fábrica de rate limit: un contador por formulario público) `limitarHealth` y `soloAdmin` = `exigirConfiguracion` (503 sin `JWT_SECRET`) + `limitarIntentos` (cuenta los 401 por IP) + `requerirSesion` (verifica el JWT y, en la base, que el usuario siga activo con la misma `sesion_version`; deja `req.usuario`). **Toda ruta nueva que lea o modifique datos de clientes debe llevar `soloAdmin`.** Si el frontend carga un recurso externo nuevo, añadirlo a la CSP.
- **Sesiones**: `utils/sesion.js` (bcrypt costo 12, `crearSesion`/`leerSesion` con JWT HS256 y emisor fijo), `routes/auth.routes.js` (`/api/auth/login`, `yo`, `cambiar-clave`, `accesos`), `repositories/usuarios.repository.js` y `validators/usuarios.validator.js`. Los usuarios solo se crean con `scripts/usuarios.js` (no hay registro por API).
- **middlewares/errorHandler.js**: traduce errores MySQL (`ER_ROW_IS_REFERENCED_2` → 409, `ER_NO_REFERENCED_ROW_2` → 400…). En respuestas 5xx nunca expone detalles.
- `app.js` construye la app sin abrir el puerto (lo usan las pruebas) y, si existe `frontend/dist`, sirve el frontend con fallback a `index.html`. `server.js` comprueba MySQL antes de abrir el puerto y cierra de forma ordenada.
- Pruebas: `tests/setup-env.js` fija variables para que no dependan de `.env` ni del frontend compilado, sube el rate limit y define un `JWT_SECRET` de pruebas. Los archivos que tocan rutas de gestión simulan `repositories/usuarios.repository` y usan `tests/helpers/sesion.js` (`cabeceraAdmin()`); las llamadas llevan `.set(ADMIN)`. `tests/seguridad.test.js` baja los límites para probarlos.
- `server.js` escucha en `HOST` (por defecto `127.0.0.1`), no arranca si `JWT_SECRET` tiene menos de 32 caracteres y avisa si falta la migración 002 o no hay usuarios.
- `app.js` sirve `index.html` con `sendFile('index.html', { root })`: con Express 5 una ruta absoluta que pase por una carpeta con punto (`.claude/`) daría 404.
- `app.js` convierte un `req.body` ausente en `{}`: con Express 5 llega `undefined` si no hay JSON y los validadores fallarían con 500.
- `config/env.js` carga `.env` (dotenv con `quiet: true`). El pool usa `dateStrings: ['DATE']`, así que las fechas llegan como `AAAA-MM-DD`.
- Formato de error de la API: `{ "error": "mensaje" }`.

**Agregar un recurso nuevo:** crear `validator`, `repository`, `controller` y `routes`, montarlo en `routes/index.js`, añadir las pruebas en `tests/api.test.js` (mockeando `pool.query`), la tabla en `database/schema.sql` + una migración nueva numerada, y documentarlo en la tabla de API del README.

## Arquitectura del frontend

- `src/app/core/`: `models/`, `services/` (HttpClient con `inject()`, URL tomada de `environment.apiUrl`) y `data/servicios.ts` (fuente única de los servicios del taller).
- Rutas: `/` → `features/inicio` (página pública, con `reservas` y `contacto`); `/admin` → `features/admin/admin.routes.ts` con carga diferida: `entrar` y, tras `core/guards/sesion.guard.ts`, `panel` con `reservas`, `mensajes`, `clientes`, `bicicletas`, `ordenes` y `cuenta`.
- `core/services/sesion.service.ts` guarda la sesión (token, expira, usuario) en sessionStorage; `core/interceptors/sesion.interceptor.ts` añade el token solo a `environment.apiUrl` (no al login) y ante un 401 cierra la sesión y lleva a `/admin/entrar?volver=…`.
- Servicios por recurso en `core/services/` (`clientes`, `bicicletas`, `ordenes`, `reservas`, `contacto`), modelos del panel en `core/models/admin.model.ts`, pipes `fecha`, `fechaHora` y `pesos` en `core/pipes/formato.pipes.ts` y `shared/boton-eliminar.ts` (confirmación en dos pasos, sin `confirm()`).
- Reglas de Angular en `frontend/.claude/CLAUDE.md`: standalone sin `standalone: true`, signals, `OnPush`, formularios reactivos, `@if`/`@for`, `input()`/`output()`, accesibilidad WCAG AA.
- Estilos: los globales están en `src/styles.css` (variables `--primary`, `--muted`… y clases `.reservation-form`, `.form-row`, `.form-msg--ok/--error`, `.btn`, `.card`; las del panel empiezan por `.admin-`). Los estilos propios de cada componente van en su `.css`.
- Pruebas: `*.spec.ts` con `provideHttpClientTesting()` y `HttpTestingController`.

## Reglas

- **Nunca** leer, mostrar ni commitear `backend/.env`, que contiene credenciales reales. La plantilla es `.env.example`.
- No modificar la base de datos real `allbikes` sin permiso explícito. Para probar SQL, usar una base temporal y borrarla al terminar.
- Cambios de esquema: siempre crear una migración nueva en `database/migrations/NNN_descripcion.sql` y actualizar `schema.sql`. No editar migraciones ya aplicadas.
- Commits en español, en modo imperativo y pequeños. Rama principal: `main`.

## Estado actual (diciembre 2026)

Hecho: reestructuración en monorepo, backend por capas, frontend reparado (componentes de Reservas y Contacto), carpeta `database/` con esquema, seed y migración 001, CI y README. La licencia fue MIT hasta el commit 8d61d89; desde entonces, todos los derechos reservados (`LICENSE`).

- Publicado en GitHub (repo público `allbikes-jl`, rama `main`) con la CI en verde. El correo del repo es el noreply de GitHub (configurado solo en este repo).
- Base local `allbikes` migrada con la 001 (9-dic-2026). El respaldo previo de `reservas` y `contactos` está en `ADSO/respaldos/` (fuera del repo) y se comprobó restaurándolo en una base temporal.
- No hay `mysql`/`mysqldump` en el PATH: para respaldos, usar un script Node con `mysql2` y `src/config/env.js`. Ojo: `mysql2` devuelve las columnas JSON como objetos y hay que pasarlas por `JSON.stringify` antes de generar `INSERT`.
- Diciembre 10: Angular 22.3.3 (0 vulnerabilidades), actions v7, registro de migraciones (la base local tiene la 001 registrada), helmet + CSP, límite de cuerpo, rate limit en formularios, `/api/health` con MySQL y el backend sirviendo el frontend compilado. Probado de extremo a extremo con MySQL en bases temporales.
- Diciembre 12: seguridad en GitHub (Dependabot, CodeQL, CI con permisos de lectura y `npm audit`, `SECURITY.md` con protocolo de incidentes) y clave de administración `ADMIN_TOKEN` para todas las rutas de gestión; el servidor escucha solo en `127.0.0.1`. Backend 50 pruebas, frontend 13.
- Para pruebas manuales con MySQL: usar una base temporal (`DB_NAME=allbikes_tmp_x`), un puerto libre y comprobar en el log de arranque el nombre de la base antes de enviar escrituras. En Windows, detener el servidor por PID (`Stop-Process`): `kill -INT` desde Git Bash no lo cierra.

- Diciembre 17: alertas de CodeQL corregidas; Express 5, ESLint 10, Jest 30, dotenv 18, Angular 22.3.4, Vitest 5 (npm audit en 0); usuarios con contraseña (migración 002, `ADMIN_TOKEN` retirado) y panel `/admin`. Backend 70 pruebas, frontend 26. Probado de extremo a extremo en una base temporal.
- mysql2 3.27+ no conecta a MySQL 8 local sin `allowPublicKeyRetrieval`: se activa solo si `DB_HOST` es local (`config/env.js`).

### Pendiente, en orden

1. Aplicar la migración 002 en la base real `allbikes` (con permiso y respaldo), crear el primer usuario y poner `JWT_SECRET` en `.env`.
2. Lista "Pendiente antes de publicar" de `SECURITY.md` (HTTPS, usuario MySQL con permisos mínimos, respaldos, auditoría de cambios).
3. Paginación en los listados y elegir dónde desplegar (backend + MySQL y frontend en el mismo dominio bajo `/api`).
