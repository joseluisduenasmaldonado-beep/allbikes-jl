// Cabeceras de seguridad (helmet) y límite de peticiones para los formularios públicos.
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

module.exports = { cabeceras, limitarFormulario };
