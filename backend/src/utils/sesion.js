// Contraseñas (bcrypt) y sesiones (JWT firmado con JWT_SECRET).
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { env } = require('../config/env');

// Costo de bcrypt: ~0,2 s por intento en un PC normal; frena los ataques de fuerza bruta.
const COSTO_BCRYPT = 12;
const EMISOR = 'allbikes-jl';

// Hash con el mismo costo que uno real: si el correo no existe se compara contra este,
// para que la respuesta tarde lo mismo y no revele qué correos están registrados.
const HASH_FALSO = bcrypt.hashSync('no-es-una-clave-real', COSTO_BCRYPT);

function cifrarClave(clave) {
  return bcrypt.hash(clave, COSTO_BCRYPT);
}

function compararClave(clave, hash) {
  return bcrypt.compare(clave, hash || HASH_FALSO);
}

function crearSesion(usuario) {
  const segundos = env.sesionHoras * 3600;
  const token = jwt.sign({ v: usuario.sesion_version }, env.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: segundos,
    subject: String(usuario.id),
    issuer: EMISOR,
  });
  return {
    token,
    expira: new Date(Date.now() + segundos * 1000).toISOString(),
    usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email },
  };
}

// Devuelve { id, version } si el token es válido y no ha caducado; si no, null.
function leerSesion(token) {
  try {
    const datos = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'], issuer: EMISOR });
    const id = Number(datos.sub);
    if (!Number.isInteger(id) || !Number.isInteger(datos.v)) return null;
    return { id, version: datos.v };
  } catch {
    return null;
  }
}

module.exports = { cifrarClave, compararClave, crearSesion, leerSesion };
