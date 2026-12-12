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

// Una clave corta se adivina: se exige un mínimo razonable antes de abrir el puerto.
const LARGO_MINIMO_CLAVE = 32;

async function iniciar() {
  if (env.adminToken && env.adminToken.length < LARGO_MINIMO_CLAVE) {
    console.error(`✖ ADMIN_TOKEN es demasiado corta (mínimo ${LARGO_MINIMO_CLAVE} caracteres). Genera una con:`);
    console.error("  node -e \"console.log(require('crypto').randomBytes(32).toString('base64url'))\"");
    process.exit(1);
  }

  try {
    await pool.query('SELECT 1');
  } catch (err) {
    console.error(`✖ No se pudo conectar a MySQL: ${CAUSAS[err.code] || err.code || err.message}`);
    process.exit(1);
  }

  const server = app.listen(env.port, env.host, () => {
    console.log(`Backend corriendo en http://localhost:${env.port} (base "${env.db.name}")`);
    if (env.host !== '127.0.0.1' && env.host !== 'localhost') {
      console.log(`Atención: escuchando en ${env.host}; otros equipos de la red pueden conectarse.`);
    }
    if (!env.adminToken) {
      console.log('Gestión deshabilitada: define ADMIN_TOKEN en .env para ver y administrar reservas.');
    }
    if (fs.existsSync(env.frontendDist)) {
      console.log(`Sirviendo también el frontend compilado en http://localhost:${env.port}`);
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
