// Cabeceras de seguridad (helmet), límites de peticiones y sesión obligatoria
// para las rutas de gestión.
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const { env } = require('../config/env');
const usuarios = require('../repositories/usuarios.repository');
const { leerSesion } = require('../utils/sesion');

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

// --- Panel de administración: sesión de usuario (JWT) ---
// El panel envía "Authorization: Bearer <token>" con el token que entrega POST /api/auth/login.

// Sin JWT_SECRET no se pueden firmar ni comprobar sesiones: la gestión queda cerrada (503).
function exigirConfiguracion(req, res, next) {
  if (!env.jwtSecret) {
    return res.status(503).json({
      error: 'La gestión está deshabilitada: falta configurar JWT_SECRET en el servidor.',
    });
  }
  next();
}

function noAutorizado(res, mensaje) {
  res.set('WWW-Authenticate', 'Bearer');
  return res.status(401).json({ error: mensaje });
}

// Comprueba el token y, en la base, que el usuario siga activo y no haya cambiado su contraseña
// (sesion_version): así cerrar sesiones o desactivar a alguien surte efecto de inmediato.
async function requerirSesion(req, res, next) {
  const [tipo, token] = (req.get('authorization') || '').split(' ');
  const sesion = tipo === 'Bearer' && token ? leerSesion(token) : null;
  if (!sesion) return noAutorizado(res, 'Inicia sesión para continuar.');
  try {
    const usuario = await usuarios.findParaSesion(sesion.id);
    if (!usuario || !usuario.activo || usuario.sesion_version !== sesion.version) {
      return noAutorizado(res, 'Tu sesión terminó. Vuelve a iniciar sesión.');
    }
    req.usuario = {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      sesion_version: usuario.sesion_version,
    };
    next();
  } catch (err) {
    next(err);
  }
}

// Frena a quien prueba contraseñas o tokens: solo cuentan los intentos rechazados (401).
const limitarIntentos = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.rateLimitIntentosAdmin,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  requestWasSuccessful: (req, res) => res.statusCode !== 401,
  message: { error: 'Demasiados intentos fallidos. Espera 15 minutos.' },
});

// Se usa delante de cada ruta de gestión: configuración, freno y sesión.
const soloAdmin = [exigirConfiguracion, limitarIntentos, requerirSesion];

module.exports = { cabeceras, limitarFormulario, limitarHealth, exigirConfiguracion, limitarIntentos, soloAdmin };
