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
src/
├── negocio/        ficha del negocio y su validación
├── demo/           demostración pública (no se incluye en la versión instalada)
└── app/
    ├── core/       servicios, modelos, sesión (guard e interceptor), pipes y tema de color
    ├── features/   una carpeta por pantalla: inicio, reservas, contacto y admin/
    └── shared/     componentes reutilizables
```

- Componentes standalone con signals, `OnPush` y formularios reactivos.
- El panel (`/admin`) se descarga solo cuando alguien entra en él.
- El interceptor envía el token únicamente a la API propia. Ante un 401 cierra la sesión y vuelve a la
  pantalla de entrada, recordando a dónde iba la persona.
- La sesión vive en `sessionStorage`: aguanta una recarga y se borra al cerrar la pestaña.

### Ficha del negocio

`src/negocio/ficha.ts` es la única fuente de la marca. `NegocioService` la entrega a las pantallas y
convierte el color principal en variables CSS, con variantes que cumplen el contraste WCAG AA.
`scripts/ficha.mjs` la valida antes de compilar y escribe el título y la descripción en `index.html`,
porque los buscadores y WhatsApp los leen sin ejecutar Angular; también pinta el icono de la pestaña. Una prueba falla si el nombre del
negocio aparece fuera de la ficha. El backend no la necesita: guarda los servicios por su nombre.

### Ilustraciones

Los dibujos son propios y están en `src/app/shared/bicicleta/`. Son SVG dentro de la página, no archivos
aparte, para que tomen las variables de color de la marca. `bicicleta.svg` es un solo dibujo con dos usos:
completo en la portada (`paisaje`) y de cerca en cada servicio (`detalle-pieza`), donde se resalta la
`pieza` que indica la ficha.

### Resumen del día

El panel abre en `/admin/resumen`. `core/utils/resumen.ts` lo calcula con los listados de reservas y
órdenes que ya entrega la API, así que no hay una ruta nueva en el servidor. Sus enlaces abren cada listado
filtrado con `?estado=`.

### Demostración

`npm run build:demo` compila las mismas pantallas y cambia un solo archivo: `src/app/version.ts` por
`src/demo/version.ts`. Esa versión agrega un interceptor que responde `/api/...` con datos guardados en
el navegador y las piezas propias de la demo: barra, avisos, entrada sin contraseña y pie.

- El interceptor usa los validadores de `backend/src/validators`, así que las reglas y los mensajes son
  los del servidor. Una regla nueva en un repositorio o controlador sí hay que repetirla en
  `src/demo/api-demo.ts`.
- "Pruébalo con tu negocio" (`src/demo/marca-demo.ts`) cambia nombre, ciudad y color de la ficha mientras se
  usa la página, y quita los datos del negocio de ejemplo. Se guarda solo en el navegador del visitante.
- Los datos se generan alrededor del día de la visita y se renuevan a los siete días.
- Queda en `dist/demo`, aparte de la versión instalada. `npm run build` falla si encuentra código de la
  demo, para que la entrada sin contraseña nunca llegue a una instalación.

## Decisiones

| Decisión | Motivo |
|---|---|
| SQL directo en lugar de un ORM | El modelo es pequeño y las consultas quedan a la vista |
| El backend sirve el frontend compilado | Un solo dominio: sin CORS y con un único proceso que instalar |
| Ficha en un archivo y no en la base | La cambia quien instala, queda en el historial y se revisa al compilar |
| Ilustraciones en código y no fotos | Cambian de color con la marca, pesan pocos KB y no dependen de licencias |
| Pruebas de la API con MySQL simulado | Corren en segundos y sin instalar una base, también en la CI |
| Fechas como texto `AAAA-MM-DD` | Evita que la zona horaria cambie el día de una reserva |
| `asyncHandler` aunque Express 5 ya capture errores | Deja explícito qué controladores son asíncronos |

## Agregar un recurso

1. Tabla en una migración nueva y en `schema.sql`.
2. `validator`, `repository`, `controller` y `routes`, montado en `routes/index.js`. Si lee o modifica
   datos de clientes, lleva `soloAdmin`.
3. Pruebas en `backend/tests/`.
4. Una fila en la tabla de API del README.
