const { isNonEmptyString, isEmail } = require('./common');

// bcrypt solo usa los primeros 72 bytes: más largo daría una falsa sensación de seguridad.
const CLAVE_MIN = 12;
const CLAVE_MAX_BYTES = 72;

function validarLogin({ email, password }) {
  if (!isEmail(email)) return 'Escribe un correo válido.';
  if (typeof password !== 'string' || password.length === 0) return 'Escribe la contraseña.';
  if (Buffer.byteLength(password) > CLAVE_MAX_BYTES) return 'Correo o contraseña incorrectos.';
  return null;
}

// Reglas de una contraseña nueva (la usan la API y el script `npm run usuarios`).
function validarClaveNueva(clave, { email } = {}) {
  if (typeof clave !== 'string' || clave.length < CLAVE_MIN) {
    return `La contraseña debe tener al menos ${CLAVE_MIN} caracteres.`;
  }
  if (Buffer.byteLength(clave) > CLAVE_MAX_BYTES) {
    return `La contraseña no puede superar ${CLAVE_MAX_BYTES} bytes (unos 70 caracteres sin tildes).`;
  }
  if (!clave.trim()) return 'La contraseña no puede ser solo espacios.';
  if (email && clave.trim().toLowerCase() === String(email).trim().toLowerCase()) {
    return 'La contraseña no puede ser igual al correo.';
  }
  return null;
}

function validarUsuarioNuevo({ nombre, email }) {
  if (!isNonEmptyString(nombre, 100)) return 'El nombre es obligatorio (máximo 100 caracteres).';
  if (!isEmail(email)) return 'Correo electrónico no válido.';
  return null;
}

function validarCambioClave({ actual, nueva }, usuario) {
  if (typeof actual !== 'string' || actual.length === 0) return 'Escribe tu contraseña actual.';
  if (actual === nueva) return 'La contraseña nueva debe ser distinta de la actual.';
  return validarClaveNueva(nueva, usuario);
}

module.exports = { CLAVE_MIN, validarLogin, validarClaveNueva, validarUsuarioNuevo, validarCambioClave };
