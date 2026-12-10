const { isNonEmptyString, isPositiveInt } = require('./common');

function validarBicicleta({ cliente_id, marca, modelo, color, anio }) {
  const anioMax = new Date().getFullYear() + 1;
  if (!isPositiveInt(cliente_id)) return 'Debes indicar un cliente válido.';
  if (!isNonEmptyString(marca, 50)) return 'La marca es obligatoria (máximo 50 caracteres).';
  if (modelo && (typeof modelo !== 'string' || modelo.length > 50)) {
    return 'El modelo no puede superar 50 caracteres.';
  }
  if (color && (typeof color !== 'string' || color.length > 30)) {
    return 'El color no puede superar 30 caracteres.';
  }
  if (anio !== undefined && anio !== null && (!Number.isInteger(anio) || anio < 1950 || anio > anioMax)) {
    return `El año debe estar entre 1950 y ${anioMax}.`;
  }
  return null;
}

module.exports = { validarBicicleta };
