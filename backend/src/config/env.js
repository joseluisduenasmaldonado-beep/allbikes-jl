// Configuración centralizada. Carga .env una sola vez y expone valores tipados.
const path = require('node:path');
// quiet: dotenv 17+ anuncia en consola cada vez que carga el archivo.
require('dotenv').config({ quiet: true });

// MySQL en este mismo equipo: la conexión no pasa por ninguna red que alguien pueda espiar.
function esHostLocal(host) {
  return ['localhost', '127.0.0.1', '::1'].includes(String(host || '').toLowerCase());
}

// MySQL 8 (caching_sha2_password) pide la clave pública del servidor cuando no hay TLS.
// mysql2 3.27+ ya no la acepta por defecto: se permite solo en local, o si se fuerza con
// DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true|false.
function permitirClavePublica(valor, host) {
  if (valor === 'true') return true;
  if (valor === 'false') return false;
  return esHostLocal(host);
}

function entero(valor, porDefecto) {
  const n = Number(valor);
  return Number.isInteger(n) && n >= 0 ? n : porDefecto;
}

const env = {
  port: entero(process.env.PORT, 3000),
  // Interfaz de red donde escucha. 127.0.0.1 = solo este computador; 0.0.0.0 = toda la red
  // (necesario en un servidor o contenedor, siempre detrás de HTTPS).
  host: process.env.HOST || '127.0.0.1',
  // Secreto con el que se firman las sesiones del panel (JWT). Vacío = gestión deshabilitada.
  jwtSecret: process.env.JWT_SECRET || '',
  // Horas que dura una sesión del panel antes de pedir la contraseña otra vez.
  sesionHoras: entero(process.env.SESION_HORAS, 8) || 8,
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:4200',
  // Número de proxies inversos delante del backend (Nginx, Render…). 0 = conexión directa.
  // Sirve para que el rate limit vea la IP real del cliente.
  trustProxy: entero(process.env.TRUST_PROXY, 0),
  // Peticiones permitidas por IP a los formularios públicos (POST reservas/contacto) cada 15 min.
  rateLimitFormularios: entero(process.env.RATE_LIMIT_FORMULARIOS, 10),
  // Intentos fallidos (contraseña o sesión no válidas) permitidos por IP cada 15 min antes de bloquear.
  rateLimitIntentosAdmin: entero(process.env.RATE_LIMIT_INTENTOS_ADMIN, 10),
  // Consultas por IP a /api/health cada minuto (cada una pregunta a MySQL).
  rateLimitHealth: entero(process.env.RATE_LIMIT_HEALTH, 60),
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
    permitirClavePublica: permitirClavePublica(process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL, process.env.DB_HOST),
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

module.exports = { env, assertDbConfig, permitirClavePublica };
