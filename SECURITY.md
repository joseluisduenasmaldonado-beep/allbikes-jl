# Seguridad — All Bikes JL

## Reportar una vulnerabilidad

Si encuentras un fallo de seguridad, **no abras un issue público**. Usa
**Security → Report a vulnerability** en este repositorio (reporte privado de GitHub).

## Qué protege el proyecto

La aplicación guarda datos personales de clientes del taller (nombre, teléfono, correo,
bicicletas y órdenes). Las medidas están pensadas para que esos datos no queden expuestos.

### Backend (Express)

| Medida | Dónde |
|---|---|
| Rutas de gestión (listar/editar/borrar reservas, mensajes, clientes, bicicletas, órdenes) exigen `Authorization: Bearer <ADMIN_TOKEN>` | `src/middlewares/seguridad.js` (`soloAdmin`) |
| Sin `ADMIN_TOKEN` la gestión queda **deshabilitada** (503): falla cerrada, nunca abierta | `requerirAdmin` |
| La clave se compara en tiempo constante y debe tener ≥ 32 caracteres (el servidor no arranca con una más corta) | `mismaClave`, `server.js` |
| Máximo 10 claves incorrectas por IP cada 15 min (`429`) | `limitarIntentosAdmin` |
| Formularios públicos limitados por IP (10 envíos / 15 min, contador por formulario) | `limitarFormulario()` |
| Cabeceras con helmet: CSP solo propia + mapa de Google, `nosniff`, `X-Frame-Options`, HSTS, sin `X-Powered-By` | `cabeceras` |
| Cuerpos JSON de máximo 20 kB | `app.js` |
| Validación de todas las entradas y SQL solo con placeholders `?` | `validators/`, `repositories/` |
| Errores 5xx sin detalles internos; `/api/health` no revela causas | `errorHandler.js`, `app.js` |
| Escucha solo en `127.0.0.1` salvo que se configure `HOST` | `server.js` |
| Credenciales solo en `backend/.env` (ignorado por git); plantilla en `.env.example` | `.gitignore` |

### Frontend (Angular)

- La clave de administración se pide al pulsar "Ver reservas" y vive **solo en memoria**
  (se olvida al recargar o cerrar la pestaña). Si el backend la rechaza, se borra.
- El interceptor solo envía la clave a nuestra propia API, nunca a otros dominios.
- Angular escapa todo lo que se muestra; no se usa `innerHTML`.

### Repositorio y CI (GitHub)

- Escaneo de secretos y **push protection** activos (GitHub bloquea un push que contenga una clave).
- **Dependabot**: alertas, PR automáticos de seguridad y revisión semanal (`.github/dependabot.yml`).
- **CodeQL** analiza JavaScript/TypeScript y los workflows en cada PR y cada lunes (`.github/workflows/codeql.yml`).
- La CI corre con permisos de solo lectura y falla si hay vulnerabilidades altas en dependencias de producción (`npm audit`).
- Commits con el correo *noreply* de GitHub para no publicar el correo personal.

## Alertas aceptadas por ahora

Ninguna. Las de **glob y minimatch** (media, 12-dic-2026), que llegaban por Jest y nodemon, se cerraron el
17-dic-2026 subiendo a Jest 30 y forzando las versiones corregidas con `overrides` en `backend/package.json`
(`glob ^14.0.6`, `minimatch ^11.0.8`). Cuando Jest y nodemon las traigan por sí mismos, esos `overrides`
se pueden quitar: comprobar con `npm ls glob minimatch` y `npm audit`.

### Actualizaciones que Dependabot no propone

- **TypeScript:** solo la versión que admite Angular (Angular 22 exige `>=6.0 <6.1`). Se sube con `ng update`.
- **@types/node:** sigue a la versión de Node de la CI (22), no a la última, para no usar funciones que el
  servidor aún no tiene.

## Pendiente antes de publicar en internet

1. **Usuarios con contraseña** (tabla `usuarios`, bcrypt, sesiones o JWT con expiración) en lugar de una
   sola clave compartida. Requiere la migración 002.
2. **HTTPS** obligatorio en el servidor (sin él, la clave viaja en claro).
3. Usuario de MySQL propio de la app con permisos mínimos (`SELECT, INSERT, UPDATE, DELETE` sobre `allbikes`), no `root`.
4. Respaldos automáticos de la base y prueba de restauración.
5. Registro (log) de accesos a la gestión.

## Si pasa algo (protocolo de incidentes)

| Situación | Qué hacer |
|---|---|
| Se filtró `ADMIN_TOKEN` | Generar una nueva (`node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`), cambiarla en `.env` y reiniciar el servidor. La anterior deja de servir al instante. |
| Se subió `.env` o una contraseña a GitHub | Cambiar **primero** la contraseña de MySQL y la clave; después borrar el archivo del repo. Borrar el commit no basta: el secreto ya es público. |
| Llegan reservas o mensajes basura | Bajar `RATE_LIMIT_FORMULARIOS` en `.env` y reiniciar. Borrar los registros desde la gestión. |
| Muchos `429` de "Demasiados intentos" | Alguien prueba claves: revisar que la clave sea larga y aleatoria; cambiarla si hay dudas. |
| Datos borrados o alterados | Detener el servidor y restaurar el último respaldo (ver `ADSO/respaldos/`). |
| Alerta de Dependabot o CodeQL | Revisar la pestaña **Security**; fusionar el PR de Dependabot si la CI pasa. |
