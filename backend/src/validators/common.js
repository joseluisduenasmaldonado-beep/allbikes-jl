// Validaciones reutilizables para los datos que llegan a la API

const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

const ESTADOS_RESERVA = ['pendiente', 'confirmada', 'completada', 'cancelada'];
const ESTADOS_ORDEN = ['recibida', 'en_proceso', 'lista', 'entregada'];

function isNonEmptyString(value, maxLength = 255) {
  return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= maxLength;
}

// usuario@dominio.ext: una sola @, sin espacios y con un punto dentro del dominio.
// Se revisa por partes y no con una expresión regular con varios "+" seguidos, que con
// ciertos textos tarda muchísimo (ReDoS) y permitiría frenar el servidor.
function isEmail(value) {
  if (!isNonEmptyString(value, 100)) return false;
  const texto = value.trim();
  if (/\s/.test(texto)) return false;
  const partes = texto.split('@');
  if (partes.length !== 2) return false;
  const [usuario, dominio] = partes;
  return usuario.length > 0 && dominio.slice(1, -1).includes('.');
}

// Acepta solo fechas reales en formato AAAA-MM-DD (rechaza, por ejemplo, 2024-02-30)
function isDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

function isTime(value) {
  return typeof value === 'string' && TIME_REGEX.test(value);
}

// El id más grande que admite una columna INT de MySQL: por encima, la base daría error.
const ENTERO_MAX = 2147483647;

function isPositiveInt(value) {
  if (typeof value !== 'number' && typeof value !== 'string') return false;
  const n = Number(value);
  return Number.isInteger(n) && n > 0 && n <= ENTERO_MAX;
}

module.exports = {
  ESTADOS_RESERVA,
  ESTADOS_ORDEN,
  isNonEmptyString,
  isEmail,
  isDate,
  isTime,
  isPositiveInt,
};
