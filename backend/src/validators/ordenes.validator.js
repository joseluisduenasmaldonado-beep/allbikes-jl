const { ESTADOS_ORDEN, isNonEmptyString, isPositiveInt } = require('./common');

// El total cabe en DECIMAL(10,2): hasta 99.999.999,99.
const TOTAL_MAX = 99999999.99;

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
  if (total !== undefined && (typeof total !== 'number' || !Number.isFinite(total) || total < 0)) {
    return 'El total debe ser un número mayor o igual a 0.';
  }
  if (total !== undefined && total > TOTAL_MAX) {
    return 'El total supera el máximo permitido (99.999.999).';
  }
  return null;
}

module.exports = { validarOrden, validarEstadoOrden };
