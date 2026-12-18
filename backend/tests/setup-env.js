// Se ejecuta antes de cada archivo de pruebas.
// Variables mínimas para que la configuración cargue sin .env (como en la CI).
process.env.DB_HOST ??= 'localhost';
process.env.DB_USER ??= 'pruebas';
process.env.DB_PASSWORD ??= '';
process.env.DB_NAME ??= 'pruebas';
// Las pruebas hacen muchos POST seguidos: el límite de formularios no debe interferir,
// salvo en las que lo prueban expresamente (tests/seguridad.test.js lo baja).
process.env.RATE_LIMIT_FORMULARIOS ??= '1000';
// Que las pruebas no dependan de si el frontend está compilado en esta máquina.
process.env.FRONTEND_DIST ??= '__sin_frontend__';
// Secreto de pruebas para firmar las sesiones del panel (las rutas de gestión las exigen).
process.env.JWT_SECRET ??= 'secreto-de-pruebas-0123456789abcdefghijklmnop';
