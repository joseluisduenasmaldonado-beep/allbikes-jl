# Instalar el sistema para un cliente

Pasos para llevar el sistema de la demostración a un negocio real. Cada cliente tiene su propio repositorio,
su base de datos y su servidor: los datos de uno nunca se mezclan con los de otro.

## Antes de empezar

Pide al cliente:

- [ ] Nombre del negocio, eslogan, ciudad y una descripción corta.
- [ ] Color principal y, si tiene, el logo.
- [ ] Una foto para la portada, solo si es suya o tiene permiso para usarla. Sin foto queda la ilustración.
- [ ] Servicios, con precio "desde" y duración aproximada.
- [ ] Teléfono, WhatsApp, correo, horario y el enlace del mapa.
- [ ] Nombre y correo de cada persona que usará el panel.
- [ ] Un dominio y un servidor con Node.js 22.18 o superior, MySQL 8 y HTTPS.

Deja por escrito qué incluye el precio, quién paga el dominio y el servidor, y la autorización de uso que
exige la [licencia](../LICENSE).

## 1. Repositorio del cliente

Crea en GitHub un repositorio **privado** y vacío, y copia este proyecto en él:

```bash
git clone https://github.com/joseluisduenasmaldonado-beep/allbikes-jl.git nombre-cliente
cd nombre-cliente
git remote rename origin producto
git remote add origin <dirección del repositorio privado>
git push -u origin main
```

`producto` queda como la fuente de las mejoras y `origin` como el repositorio del cliente. En
`.github/workflows/ci.yml` borra el trabajo `publicar-demo` y el paso que prepara su artefacto: son solo para la
demostración.

## 2. Ficha del negocio

Edita `frontend/src/negocio/ficha.ts` con los datos del cliente. Cambia también `id`, y las imágenes van en
`frontend/src/assets/`. Quita `ubicacionEjemplo` y pon en `mapaUrl` el enlace de Google Maps > Compartir > Insertar un
mapa; cambia también el `horario`, que es de ejemplo. Las reservas aceptan horas de 06:00 a 20:00: si el negocio
atiende en otro horario, cambia el límite en `backend/src/validators/reservas.validator.js` y en
`frontend/src/app/core/utils/fecha.ts`. Después:

```bash
cd frontend
npm ci
npm run build
```

Si falta un dato o una imagen pesa demasiado, la compilación se detiene y dice qué corregir.

> Elige bien los nombres de los servicios antes de recibir reservas. Cada reserva guarda el nombre que tenía
> el servicio ese día; si lo cambias después, las anteriores conservan el nombre viejo.

## 3. Base de datos

En el servidor:

```bash
cd backend
npm ci --omit=dev
cp .env.example .env
```

1. En `.env`, pon en `DB_NAME` el nombre de la base del cliente y, solo por ahora, una cuenta administradora de
   MySQL en `DB_USER` y `DB_PASSWORD`.
2. Crea la base y las tablas con `npm run db:schema`. No ejecutes `db:seed`: son datos de ejemplo.
3. En MySQL, crea el usuario con el que trabajará el sistema. Solo puede leer y escribir en esa base:

   ```sql
   CREATE USER 'app_cliente'@'localhost' IDENTIFIED BY '<contraseña larga y única>';
   GRANT SELECT, INSERT, UPDATE, DELETE ON nombre_cliente.* TO 'app_cliente'@'localhost';
   ```

4. Cambia `DB_USER` y `DB_PASSWORD` en `.env` por los de `app_cliente`. La cuenta administradora no debe quedar ahí.

## 4. Configuración del servidor

En `backend/.env`:

| Variable | Valor |
|---|---|
| `JWT_SECRET` | Uno nuevo para cada cliente. El comando para generarlo está en `.env.example` |
| `CORS_ORIGIN` | `https://` y el dominio del cliente |
| `TRUST_PROXY` | `1` si hay un Nginx o similar delante, para que los límites por IP usen la IP real |
| `HOST` | Se deja sin definir si el proxy está en el mismo servidor: así nadie llega al backend sin pasar por HTTPS |

El archivo `.env` no se sube a GitHub ni se envía por chat o correo.

## 5. Usuarios del panel

```bash
npm run usuarios -- crear
```

Repite el comando por cada persona. Lo mejor es que cada una escriba su propia contraseña; si no se puede,
que la cambie en **Mi cuenta** al entrar por primera vez.

## 6. Ponerlo en marcha

```bash
npm start
```

En un servidor, usa el administrador de procesos que tenga (systemd, PM2 o el del proveedor) para que el
sistema vuelva solo después de un reinicio. El backend entrega la página, el panel y la API en el mismo
puerto; el proxy solo tiene que enviarle el tráfico del dominio con HTTPS.

## 7. Comprobar antes de entregar

- [ ] La página abre con `https://` y con `http://` lleva a la versión segura.
- [ ] `/api/health` responde bien.
- [ ] Una reserva de prueba hecha desde un celular aparece en el panel.
- [ ] El panel no abre sin contraseña.
- [ ] No aparece la barra "Demostración" ni datos de ejemplo.
- [ ] Teléfono, WhatsApp y mapa llevan al lugar correcto.
- [ ] Hay un respaldo diario de la base y ya se probó restaurar uno.
- [ ] Está resuelta la lista "Pendiente antes de publicar en internet" de [SECURITY.md](../SECURITY.md).
- [ ] La reserva de prueba quedó borrada.

El sistema guarda nombres, teléfonos y correos. En Colombia eso lo regula la Ley 1581 de 2012: el negocio debe
informar para qué usa los datos y atender a quien pida corregirlos o borrarlos. Acuerda con el cliente dónde
publicará su política de tratamiento de datos.

## Llevar mejoras del producto a un cliente

```bash
git fetch producto
git merge producto/main
```

Si hay conflicto en `ficha.ts` o en `ci.yml`, se conserva la versión del cliente. Después, en este orden:

1. Respaldo de la base.
2. `npm ci --omit=dev` en `backend/`.
3. `npm run db:migrate:estado` y, si hay pendientes, `npm run db:migrate` con la cuenta administradora.
4. `npm ci` y `npm run build` en `frontend/`.
5. Reiniciar el backend y repetir las comprobaciones principales.
