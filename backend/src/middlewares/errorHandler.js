// Manejador de errores global. Traduce errores de MySQL comunes a respuestas
// entendibles y nunca expone detalles internos en errores 5xx.

const MYSQL_ERRORS = {
  ER_NO_REFERENCED_ROW_2: [400, 'Alguno de los registros relacionados no existe.'],
  ER_ROW_IS_REFERENCED_2: [409, 'No se puede eliminar porque tiene registros asociados.'],
  ER_DUP_ENTRY: [409, 'Ya existe un registro con esos datos.'],
  ER_DATA_TOO_LONG: [400, 'Algún campo excede la longitud permitida.'],
  ER_WARN_DATA_OUT_OF_RANGE: [400, 'Algún número está fuera del rango permitido.'],
};

// Express identifica el manejador de errores por tener 4 parámetros.
function errorHandler(err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es JSON válido.' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'La petición es demasiado grande.' });
  }

  const mysql = MYSQL_ERRORS[err.code];
  if (mysql) {
    return res.status(mysql[0]).json({ error: mysql[1] });
  }

  const status = err.status || 500;
  if (status >= 500) console.error(err);
  const message = status < 500 ? err.message : 'Error interno del servidor';
  res.status(status).json({ error: message });
}

module.exports = errorHandler;
