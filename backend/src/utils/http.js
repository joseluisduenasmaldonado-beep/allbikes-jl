const AppError = require('./AppError');
const { isPositiveInt } = require('../validators/common');

// Lanza 400 si el validador devolvió un mensaje de error.
function assertValid(error) {
  if (error) throw AppError.badRequest(error);
}

// Convierte el :id de la URL en número o lanza 400.
function parseId(value) {
  if (!isPositiveInt(value)) throw AppError.badRequest('ID no válido.');
  return Number(value);
}

// Recorta un texto opcional; devuelve null si queda vacío.
function optionalTrim(value) {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

module.exports = { assertValid, parseId, optionalTrim };
