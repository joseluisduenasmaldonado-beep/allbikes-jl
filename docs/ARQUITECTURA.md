# Arquitectura

Cómo está organizado All Bikes JL y por qué. Para instalarlo y usarlo, ver el [README](../README.md).

```
Navegador ── Angular ──HTTP/JSON──▶ Express ──SQL──▶ MySQL
             página pública         /api
             panel /admin           (y sirve el frontend compilado)
```

## Backend

Cada petición recorre las mismas capas, y cada capa tiene una sola tarea:

| Capa | Responsabilidad |
|---|---|
| `routes/` | Conecta cada URL con su controlador y declara qué rutas exigen sesión |
| `controllers/` | Valida la entrada, la normaliza y arma la respuesta |
| `validators/` | Funciones puras: devuelven un mensaje de error o `null` |
| `repositories/` | Todo el SQL, siempre con parámetros `?`, y las transacciones |
| `middlewares/` | Seguridad, rutas inexistentes y errores |

- **Errores.** Los controladores lanzan `AppError`; `middlewares/errorHandler.js` los convierte en
  `{ "error": "mensaje" }`. Traduce los errores conocidos de MySQL (clave foránea, duplicado) a 400 o
  409 y nunca expone detalles internos en un 5xx.
- **Arranque.** `app.js` construye la aplicación sin abrir el puerto, para poder probarla.
  `server.js` comprueba la configuración y MySQL antes de escuchar, y cierra de forma ordenada.
- **Migraciones.** Cada cambio de esquema es un archivo numerado en `database/migrations/`. La tabla
  `migraciones` registra cuáles se aplicaron. `schema.sql` contiene siempre el resultado final.

### Sesiones

- Las contraseñas se guardan con bcrypt (costo 12) y la sesión es un JWT firmado que caduca.
- En cada petición se comprueba en la base que el usuario siga activo y con la misma
  `sesion_version`. Por eso cambiar la contraseña o desactivar a alguien cierra sus sesiones al momento.
- El login responde igual, y tarda lo mismo, si el correo no existe o si la contraseña es incorrecta.
- No hay registro por la web: los usuarios se crean con `npm run usuarios`.

El resto de las medidas está en [SECURITY.md](../SECURITY.md).

## Frontend

```
src/app/
├── core/       servicios HTTP, modelos, sesión (guard e interceptor), pipes y datos compartidos
├── features/   una carpeta por pantalla: inicio, reservas, contacto y admin/
└── shared/     componentes reutilizables
```

- Componentes standalone con signals, `OnPush` y formularios reactivos.
- El panel (`/admin`) se descarga solo cuando alguien entra en él.
- El interceptor envía el token únicamente a la API propia. Ante un 401 cierra la sesión y vuelve a la
  pantalla de entrada, recordando a dónde iba la persona.
- La sesión vive en `sessionStorage`: aguanta una recarga y se borra al cerrar la pestaña.

## Decisiones

| Decisión | Motivo |
|---|---|
| SQL directo en lugar de un ORM | El modelo es pequeño y las consultas quedan a la vista |
| El backend sirve el frontend compilado | Un solo dominio: sin CORS y con un único proceso que instalar |
| Pruebas de la API con MySQL simulado | Corren en segundos y sin instalar una base, también en la CI |
| Fechas como texto `AAAA-MM-DD` | Evita que la zona horaria cambie el día de una reserva |
| `asyncHandler` aunque Express 5 ya capture errores | Deja explícito qué controladores son asíncronos |

## Agregar un recurso

1. Tabla en una migración nueva y en `schema.sql`.
2. `validator`, `repository`, `controller` y `routes`, montado en `routes/index.js`. Si lee o modifica
   datos de clientes, lleva `soloAdmin`.
3. Pruebas en `backend/tests/`.
4. Una fila en la tabla de API del README.
