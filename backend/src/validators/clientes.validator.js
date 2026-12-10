const { isNonEmptyString, isEmail } = require('./common');

function validarCliente({ nombre, telefono, email }) {
  if (!isNonEmptyString(nombre, 100)) return 'El nombre es obligatorio (máximo 100 caracteres).';
  if (!isNonEmptyString(telefono, 20)) return 'El teléfono es obligatorio (máximo 20 caracteres).';
  if (email && !isEmail(email)) return 'Correo electrónico no válido.';
  return null;
}

module.exports = { validarCliente };
