const { ESTADOS_RESERVA, isNonEmptyString, isEmail, isDate, isTime } = require('./common');

// Cada validador devuelve un mensaje de error o null si los datos son válidos.
function validarReserva({ name, phone, email, services, date, time, notes }) {
  if (!isNonEmptyString(name, 100)) return 'El nombre es obligatorio (máximo 100 caracteres).';
  if (!isNonEmptyString(phone, 20)) return 'El teléfono es obligatorio (máximo 20 caracteres).';
  if (!isEmail(email)) return 'Correo electrónico no válido.';
  if (
    !Array.isArray(services) ||
    services.length === 0 ||
    !services.every((s) => isNonEmptyString(s, 100))
  ) {
    return 'Selecciona al menos un servicio válido.';
  }
  if (!isDate(date)) return 'La fecha no es válida (formato AAAA-MM-DD).';
  if (time && !isTime(time)) return 'La hora no es válida (formato HH:MM).';
  if (notes && (typeof notes !== 'string' || notes.length > 1000)) {
    return 'Las notas no pueden superar 1000 caracteres.';
  }
  return null;
}

function validarEstadoReserva(estado) {
  if (!ESTADOS_RESERVA.includes(estado)) {
    return `Estado no válido. Valores permitidos: ${ESTADOS_RESERVA.join(', ')}.`;
  }
  return null;
}

module.exports = { validarReserva, validarEstadoReserva };
