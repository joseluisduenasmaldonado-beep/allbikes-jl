const { ESTADOS_ORDEN, isNonEmptyString, isPositiveInt } = require('./common');

function validarEstadoOrden(estado) {
  if (!ESTADOS_ORDEN.includes(estado)) {
    return `Estado no válido. Valores permitidos: ${ESTADOS_ORDEN.join(', ')}.`;
  }
  return null;
}

function validarOrden({ bicicleta_id, descripcion, estado, total }) {
  if (!isPositiveInt(bicicleta_id)) return 'Debes indicar una bicicleta válida.';
  if (!isNonEmptyString(descripcion, 1000)) return 'La descripción es obligatoria (máximo 1000 caracteres).';
  if (estado !== undefined) {
    const error = validarEstadoOrden(estado);
    if (error) return error;
  }
  if (total !== undefined && (typeof total !== 'number' || total < 0)) {
    return 'El total debe ser un número mayor o igual a 0.';
  }
  return null;
}

module.exports = { validarOrden, validarEstadoOrden };
