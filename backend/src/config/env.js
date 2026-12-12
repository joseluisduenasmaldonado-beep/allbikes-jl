// Configuración centralizada. Carga .env una sola vez y expone valores tipados.
const path = require('node:path');
require('dotenv').config();

function entero(valor, porDefecto) {
  const n = Number(valor);
  return Number.isInteger(n) && n >= 0 ? n : porDefecto;
}

const env = {
  port: entero(process.env.PORT, 3000),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:4200',
  // Número de proxies inversos delante del backend (Nginx, Render…). 0 = conexión directa.
  // Sirve para que el rate limit vea la IP real del cliente.
  trustProxy: entero(process.env.TRUST_PROXY, 0),
  // Peticiones permitidas por IP a los formularios públicos (POST reservas/contacto) cada 15 min.
  rateLimitFormularios: entero(process.env.RATE_LIMIT_FORMULARIOS, 10),
  // Frontend compilado (npm run build en frontend/). Si existe, el backend lo sirve en "/".
  frontendDist: path.resolve(
    __dirname,
    '../..',
    process.env.FRONTEND_DIST || '../frontend/dist/frontend/browser'
  ),
  db: {
    host: process.env.DB_HOST,
    port: entero(process.env.DB_PORT, 3306),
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
