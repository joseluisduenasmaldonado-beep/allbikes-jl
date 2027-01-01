const { ESTADOS_RESERVA, isNonEmptyString, isEmail, isDate, isTime } = require('./common');

// Topes de una cita real: pocos servicios, fecha cercana y dentro del horario de atención.
const MAX_SERVICIOS = 20;
const MESES_MAX = 6;
const HORA_MIN = '06:00';
const HORA_MAX = '20:00';

// Hoy (solo el día) y el último día aceptado, para acotar la fecha de la reserva.
function rangoFechas() {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const maximo = new Date(hoy);
  maximo.setMonth(maximo.getMonth() + MESES_MAX);
  return { hoy, maximo };
}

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
  if (services.length > MAX_SERVICIOS) return `Selecciona como máximo ${MAX_SERVICIOS} servicios.`;
  if (!isDate(date)) return 'La fecha no es válida (formato AAAA-MM-DD).';
  const dia = new Date(`${date}T00:00:00`);
  const { hoy, maximo } = rangoFechas();
  if (dia < hoy) return 'La fecha ya pasó. Elige un día a partir de hoy.';
  if (dia > maximo) return `La fecha es demasiado lejana (máximo ${MESES_MAX} meses).`;
  if (time && !isTime(time)) return 'La hora no es válida (formato HH:MM).';
  if (time && (time < HORA_MIN || time > HORA_MAX)) {
    return `La hora debe estar entre ${HORA_MIN} y ${HORA_MAX}.`;
  }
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
