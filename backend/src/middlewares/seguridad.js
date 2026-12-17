// Cabeceras de seguridad (helmet), límite de peticiones para los formularios públicos
// y clave de administración para las rutas de gestión.
const crypto = require('node:crypto');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const { env } = require('../config/env');

// Content-Security-Policy pensada para el frontend de Angular que sirve este mismo backend:
// solo recursos propios, más el iframe del mapa de Google en la sección de ubicación.
const cabeceras = helmet({
  contentSecurityPolicy: {
    directives: {
      'img-src': ["'self'", 'data:'],
      'frame-src': ['https://www.google.com', 'https://maps.google.com'],
      'connect-src': ["'self'"],
      // En local se navega por http: no forzar https en los recursos.
      'upgrade-insecure-requests': null,
    },
  },
});

// Evita el envío masivo de reservas o mensajes desde una misma IP (spam, abuso).
// Es una fábrica: cada formulario lleva su propio contador, para que agotar el de
// reservas no impida escribir por el de contacto.
function limitarFormulario() {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: env.rateLimitFormularios,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Demasiadas solicitudes desde esta conexión. Intenta de nuevo en unos minutos.' },
  });
}

// /api/health consulta MySQL en cada llamada: sin freno, alguien podría saturar la base
// pidiéndolo en bucle. Un monitor normal pregunta una vez por minuto o menos.
const limitarHealth = rateLimit({
  windowMs: 60 * 1000,
  limit: env.rateLimitHealth,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { status: 'error', error: 'Demasiadas consultas de estado. Intenta en un minuto.' },
});

// --- Rutas de gestión (listar, editar y borrar datos de clientes) ---
// Medida provisional hasta tener usuarios con contraseña: una sola clave larga y aleatoria
// (ADMIN_TOKEN en .env) que el panel envía como "Authorization: Bearer <clave>".

// Compara en tiempo constante (los hash igualan la longitud) para no filtrar la clave por tiempos.
function mismaClave(recibida, esperada) {
  const a = crypto.createHash('sha256').update(recibida).digest();
  const b = crypto.createHash('sha256').update(esperada).digest();
  return crypto.timingSafeEqual(a, b);
}

function requerirAdmin(req, res, next) {
  if (!env.adminToken) {
    return res.status(503).json({
      error: 'La gestión está deshabilitada: falta configurar ADMIN_TOKEN en el servidor.',
    });
  }
  const [tipo, clave] = (req.get('authorization') || '').split(' ');
  if (tipo !== 'Bearer' || !clave || !mismaClave(clave, env.adminToken)) {
    res.set('WWW-Authenticate', 'Bearer');
    return res.status(401).json({ error: 'Clave de administración incorrecta o ausente.' });
  }
  next();
}

// Frena a quien intenta adivinar la clave: solo cuentan los intentos rechazados (401).
const limitarIntentosAdmin = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.rateLimitIntentosAdmin,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  requestWasSuccessful: (req, res) => res.statusCode !== 401,
  message: { error: 'Demasiados intentos con una clave incorrecta. Espera 15 minutos.' },
});

// Se usa delante de cada ruta de gestión: primero el freno, luego la comprobación.
const soloAdmin = [limitarIntentosAdmin, requerirAdmin];

module.exports = { cabeceras, limitarFormulario, limitarHealth, soloAdmin };
