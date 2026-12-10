# All Bikes JL — guía para Claude Code

App web para un taller de bicicletas (proyecto ADSO). Monorepo con `backend/` (Express + MySQL),
`frontend/` (Angular 22) y `database/` (SQL). Idioma del código, comentarios, mensajes y commits: **español**.

## Comandos

```bash
# Backend (desde backend/)
npm run dev            # API en http://localhost:3000 (nodemon)
npm test               # Jest + Supertest, MySQL simulado: no necesita base de datos
npm run lint           # ESLint 9 (flat config)
npm run db:schema      # crea la base DB_NAME y las tablas (instalación nueva)
npm run db:seed        # datos de ejemplo
npm run db:migrate -- ../database/migrations/<archivo>.sql

# Frontend (desde frontend/)
npm start              # http://localhost:4200
npm run build          # producción (usa environment.prod.ts)
npm test               # Vitest vía ng test, sin watch
```

Antes de dar algo por terminado: `npm test` + `npm run lint` en backend y `npm run build` + `npm test` en frontend.
La CI (`.github/workflows/ci.yml`) ejecuta exactamente eso con Node 22.

## Arquitectura del backend

`routes/` → `controllers/` → `repositories/` → MySQL, con `validators/` por recurso.

- **routes/**: solo conectan URL con controlador, envolviendo cada handler con `asyncHandler` (Express 4 no captura errores async).
- **controllers/**: validan (`assertValid(validarX(req.body))`), normalizan (`trim`, `optionalTrim`, `parseId`) y responden. Para errores lanzan `AppError.badRequest/notFound`, nunca `res.status(...)` a mano.
- **repositories/**: solo SQL con placeholders `?`. Devuelven filas, `insertId` o `boolean` (fila afectada). Las transacciones viven aquí (ver `reservas.repository.create`).
- **validators/**: funciones puras que devuelven un mensaje de error o `null`. Las comunes están en `common.js`.
- **middlewares/errorHandler.js**: traduce errores MySQL (`ER_ROW_IS_REFERENCED_2` → 409, `ER_NO_REFERENCED_ROW_2` → 400…). En respuestas 5xx nunca expone detalles.
- `app.js` construye la app sin abrir el puerto (lo usan las pruebas); `server.js` es el punto de entrada.
- `config/env.js` carga `.env`. El pool usa `dateStrings: ['DATE']`, así que las fechas llegan como `AAAA-MM-DD`.
- Formato de error de la API: `{ "error": "mensaje" }`.

**Agregar un recurso nuevo:** crear `validator`, `repository`, `controller` y `routes`, montarlo en `routes/index.js`, añadir las pruebas en `tests/api.test.js` (mockeando `pool.query`), la tabla en `database/schema.sql` + una migración nueva numerada, y documentarlo en la tabla de API del README.

## Arquitectura del frontend

- `src/app/core/`: `models/`, `services/` (HttpClient con `inject()`, URL tomada de `environment.apiUrl`) y `data/servicios.ts` (fuente única de los servicios del taller).
- `src/app/features/<nombre>/`: componentes de cada funcionalidad (`reservas`, `contacto`).
- Reglas de Angular en `frontend/.claude/CLAUDE.md`: standalone sin `standalone: true`, signals, `OnPush`, formularios reactivos, `@if`/`@for`, `input()`/`output()`, accesibilidad WCAG AA.
- Estilos: los globales están en `src/styles.css` (variables `--primary`, `--muted`… y clases `.reservation-form`, `.form-row`, `.form-msg--ok/--error`, `.btn`, `.card`). Los estilos propios de cada componente van en su `.css`.
- Pruebas: `*.spec.ts` con `provideHttpClientTesting()` y `HttpTestingController`.

## Reglas

- **Nunca** leer, mostrar ni commitear `backend/.env`, que contiene credenciales reales. La plantilla es `.env.example`.
- No modificar la base de datos real `allbikes` sin permiso explícito. Para probar SQL, usar una base temporal y borrarla al terminar.
- Cambios de esquema: siempre crear una migración nueva en `database/migrations/NNN_descripcion.sql` y actualizar `schema.sql`. No editar migraciones ya aplicadas.
- Commits en español, en modo imperativo y pequeños. Rama principal: `main`.

## Estado actual (diciembre 2026)

Hecho: reestructuración en monorepo, backend por capas con 23 pruebas, frontend reparado (componentes de Reservas y Contacto) con 7 pruebas, carpeta `database/` con esquema, seed y migración 001, CI, README y licencia MIT.

### Pendiente, en orden

1. **Subir a GitHub:** el repo local tiene archivos en stage y todavía ningún commit.
   - Requiere `gh auth login` (lo hace el usuario). GitHub CLI está en `C:\Program Files\GitHub CLI\gh.exe` y puede no estar en el PATH de bash.
   - Configurar en este repo (`git config user.email`, no `--global`) el correo noreply de GitHub: `<id>+<usuario>@users.noreply.github.com`, que se obtiene con `gh api user`.
   - Crear el repo público `allbikes-jl` (`gh repo create allbikes-jl --public --source=. --push`) y verificar que la CI pase.
2. **Migrar la base local:** la base `allbikes` todavía tiene el esquema viejo (`reservas.services` en JSON, sin `estado`), por eso hoy `GET /api/reservas` falla.
   - La migración `001_reserva_servicios_y_taller.sql` ya se probó en una copia.
   - Pedir permiso, respaldar `reservas` y `contactos`, y ejecutarla.
3. **Autenticación:** las rutas de gestión y las de listar/eliminar reservas son públicas. Propuesta: tabla `usuarios`, login con bcrypt + JWT y un middleware `requireAuth` en las rutas de gestión. En el frontend, ocultar el botón "Ver reservas" de la página pública.
4. **Panel de administración en Angular** para clientes, bicicletas y órdenes (la API ya existe), con rutas en `app.routes.ts` y carga diferida.
5. Mejoras menores: paginación en los listados, rate limiting en `POST /reservas` y `POST /contacto`, y elegir dónde desplegar (backend + MySQL y frontend en el mismo dominio bajo `/api`).
