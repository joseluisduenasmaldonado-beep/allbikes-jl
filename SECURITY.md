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
| Rutas de gestión (reservas, mensajes, clientes, bicicletas, órdenes) exigen una sesión: `Authorization: Bearer <token>` | `src/middlewares/seguridad.js` (`soloAdmin`) |
| Usuarios con contraseña guardada con **bcrypt** (costo 12); mínimo 12 caracteres, máximo 72 bytes, distinta del correo | `utils/sesion.js`, `validators/usuarios.validator.js` |
| Sesión **JWT HS256** que caduca en 8 h (`SESION_HORAS`); se exige el algoritmo y el emisor al verificar | `utils/sesion.js` |
| En cada petición se comprueba en la base que el usuario siga activo y con la misma `sesion_version`: cambiar la contraseña o desactivarlo cierra sus sesiones al instante | `requerirSesion` |
| El login responde igual (y tarda lo mismo) si el correo no existe, la contraseña es mala o el usuario está inactivo | `auth.controller.js` |
| Nadie puede registrarse desde la web: los usuarios se crean desde la terminal (`npm run usuarios`) | `scripts/usuarios.js` |
| Cada intento de inicio de sesión queda registrado (correo, IP, resultado) | tabla `registro_accesos` |
| Sin `JWT_SECRET` la gestión queda **deshabilitada** (503): falla cerrada, nunca abierta. El servidor no arranca con un secreto de menos de 32 caracteres | `exigirConfiguracion`, `server.js` |
| Máximo 10 intentos fallidos (contraseña o sesión) por IP cada 15 min (`429`) | `limitarIntentos` |
| `/api/health` limitado a 60 consultas por IP y minuto (consulta MySQL) | `limitarHealth` |
| mysql2 solo pide la clave pública de MySQL 8 cuando la base es local (sin red que espiar) | `config/env.js` |
| Formularios públicos limitados por IP (10 envíos / 15 min, contador por formulario) | `limitarFormulario()` |
| Cabeceras con helmet: CSP solo propia + mapa de Google, `nosniff`, `X-Frame-Options`, HSTS, sin `X-Powered-By` | `cabeceras` |
| Cuerpos JSON de máximo 20 kB | `app.js` |
| Validación de todas las entradas y SQL solo con placeholders `?` | `validators/`, `repositories/` |
| Errores 5xx sin detalles internos; `/api/health` no revela causas | `errorHandler.js`, `app.js` |
| Escucha solo en `127.0.0.1` salvo que se configure `HOST` | `server.js` |
| Credenciales solo en `backend/.env` (ignorado por git); plantilla en `.env.example` | `.gitignore` |

### Frontend (Angular)

- El panel (`/admin`) se descarga aparte y un guard exige sesión antes de mostrar cualquier sección.
- La sesión se guarda en **sessionStorage**: sobrevive a recargar, pero se borra al cerrar la pestaña, y se
  descarta al caducar. (No se usa localStorage para que no quede abierta en un equipo compartido.)
- El interceptor solo envía el token a nuestra propia API, nunca a otros dominios. Ante un `401` cierra la
  sesión y vuelve a la pantalla de entrada. Tras el login solo se redirige a rutas internas del panel.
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

Hecho el 17-dic-2026: usuarios con contraseña (migración 002) y registro de intentos de inicio de sesión.

1. **HTTPS** obligatorio en el servidor (sin él, la contraseña y el token viajan en claro).
2. Usuario de MySQL propio de la app con permisos mínimos (`SELECT, INSERT, UPDATE, DELETE` sobre `allbikes`), no `root`.
3. Respaldos automáticos de la base y prueba de restauración.
4. Registrar también qué cambia cada usuario (quién borró o editó un registro), no solo quién entra.

## Si pasa algo (protocolo de incidentes)

| Situación | Qué hacer |
|---|---|
| Alguien conoce la contraseña de un usuario | `npm run usuarios -- clave <correo>`: cambia la contraseña y cierra todas sus sesiones al instante. Revisa `npm run usuarios -- accesos`. |
| Se filtró `JWT_SECRET` | Generar uno nuevo (`node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`), cambiarlo en `.env` y reiniciar: todas las sesiones dejan de servir. |
| Un empleado deja el taller | `npm run usuarios -- desactivar <correo>`. |
| Se subió `.env` o una contraseña a GitHub | Cambiar **primero** la contraseña de MySQL y la clave; después borrar el archivo del repo. Borrar el commit no basta: el secreto ya es público. |
| Llegan reservas o mensajes basura | Bajar `RATE_LIMIT_FORMULARIOS` en `.env` y reiniciar. Borrar los registros desde la gestión. |
| Muchos `429` de "Demasiados intentos" | Alguien prueba contraseñas: revisar `npm run usuarios -- accesos` y cambiar la contraseña si hay dudas. |
| Datos borrados o alterados | Detener el servidor y restaurar el último respaldo (ver `ADSO/respaldos/`). |
| Alerta de Dependabot o CodeQL | Revisar la pestaña **Security**; fusionar el PR de Dependabot si la CI pasa. |
