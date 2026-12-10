const { isNonEmptyString, isEmail } = require('./common');

function validarContacto({ name, email, message }) {
  if (!isNonEmptyString(name, 100)) return 'El nombre es obligatorio (máximo 100 caracteres).';
  if (!isEmail(email)) return 'Correo electrónico no válido.';
  if (!isNonEmptyString(message, 2000)) return 'El mensaje es obligatorio (máximo 2000 caracteres).';
  return null;
}

module.exports = { validarContacto };
