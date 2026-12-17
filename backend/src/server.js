// Punto de entrada: valida la configuración, comprueba MySQL y abre el puerto.
const fs = require('node:fs');
const { env } = require('./config/env');
const pool = require('./db/pool');
const app = require('./app');

// Traduce los fallos de conexión más comunes a un mensaje accionable (sin mostrar credenciales).
const CAUSAS = {
  ECONNREFUSED: 'MySQL no está escuchando en DB_HOST:DB_PORT. ¿Está iniciado el servicio?',
  ENOTFOUND: 'No se encontró el servidor indicado en DB_HOST.',
  ER_ACCESS_DENIED_ERROR: 'Usuario o contraseña de MySQL incorrectos (DB_USER / DB_PASSWORD).',
  ER_BAD_DB_ERROR: 'La base DB_NAME no existe. Créala con: npm run db:schema',
};

// Un secreto corto se adivina y con él se podrían fabricar sesiones: se exige un mínimo.
const LARGO_MINIMO_SECRETO = 32;
const COMANDO_SECRETO = "  node -e \"console.log(require('crypto').randomBytes(48).toString('base64url'))\"";

// Avisa de lo que falta para poder entrar al panel (no impide arrancar la página pública).
async function revisarPanel() {
  if (process.env.ADMIN_TOKEN) {
    console.log('Aviso: ADMIN_TOKEN ya no se usa (ahora hay usuarios con contraseña). Puedes borrarla de .env.');
  }
  if (!env.jwtSecret) {
    console.log('Gestión deshabilitada: define JWT_SECRET en .env. Genera uno con:');
    console.log(COMANDO_SECRETO);
    return;
  }
  try {
    const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM usuarios WHERE activo = 1');
    if (total === 0) {
      console.log('No hay usuarios activos para el panel. Crea uno con: npm run usuarios -- crear');
    }
  } catch (err) {
    if (err.code !== 'ER_NO_SUCH_TABLE') throw err;
    console.log('Falta la tabla de usuarios: aplica la migración con npm run db:migrate');
  }
}

async function iniciar() {
  if (env.jwtSecret && env.jwtSecret.length < LARGO_MINIMO_SECRETO) {
    console.error(`✖ JWT_SECRET es demasiado corto (mínimo ${LARGO_MINIMO_SECRETO} caracteres). Genera uno con:`);
    console.error(COMANDO_SECRETO);
    process.exit(1);
  }

  try {
    await pool.query('SELECT 1');
  } catch (err) {
    console.error(`✖ No se pudo conectar a MySQL: ${CAUSAS[err.code] || err.code || err.message}`);
    process.exit(1);
  }
  await revisarPanel();

  const server = app.listen(env.port, env.host, () => {
    console.log(`Backend corriendo en http://localhost:${env.port} (base "${env.db.name}")`);
    if (env.host !== '127.0.0.1' && env.host !== 'localhost') {
      console.log(`Atención: escuchando en ${env.host}; otros equipos de la red pueden conectarse.`);
    }
    if (fs.existsSync(env.frontendDist)) {
      console.log(`Sirviendo también el frontend compilado en http://localhost:${env.port}`);
      console.log(`Panel de administración: http://localhost:${env.port}/admin`);
    }
  });

  server.on('error', (err) => {
    const motivo = err.code === 'EADDRINUSE'
      ? `el puerto ${env.port} ya está en uso (¿otro backend abierto?). Ciérralo o cambia PORT en .env.`
      : err.message;
    console.error(`✖ No se pudo abrir el servidor: ${motivo}`);
    pool.end().finally(() => process.exit(1));
  });

  // Cierre ordenado: deja terminar las peticiones en curso y libera las conexiones.
  const cerrar = (senal) => {
    console.log(`${senal} recibido: cerrando el servidor…`);
    server.close(() => pool.end().finally(() => process.exit(0)));
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGINT', cerrar);
  process.on('SIGTERM', cerrar);
}

iniciar();
