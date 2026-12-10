// Configuración centralizada. Carga .env una sola vez y expone valores tipados.
require('dotenv').config();

const env = {
  port: Number(process.env.PORT) || 3000,
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:4200',
  db: {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    name: process.env.DB_NAME,
  },
};

// Falla de inmediato al arrancar si falta configuración de base de datos.
function assertDbConfig() {
  const missing = ['DB_HOST', 'DB_USER', 'DB_NAME'].filter((k) => !process.env[k]);
  if (missing.length > 0) {
    throw new Error(`Faltan variables de entorno: ${missing.join(', ')}. Revisa tu archivo .env`);
  }
  if (process.env.DB_PASSWORD === undefined) {
    throw new Error('Falta la variable de entorno DB_PASSWORD (puede estar vacía, pero debe existir)');
  }
}

module.exports = { env, assertDbConfig };
