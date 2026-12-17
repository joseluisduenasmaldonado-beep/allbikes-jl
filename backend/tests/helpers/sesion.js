// Sesión de pruebas: un usuario activo y la cabecera Authorization que enviaría el panel.
// Requiere que el archivo de pruebas simule el repositorio de usuarios:
//   jest.mock('../src/repositories/usuarios.repository');
const { crearSesion } = require('../../src/utils/sesion');

const USUARIO = { id: 1, nombre: 'Admin Pruebas', email: 'admin@pruebas.co', activo: 1, sesion_version: 0 };

function cabeceraAdmin(usuario = USUARIO) {
  return { Authorization: `Bearer ${crearSesion(usuario).token}` };
}

module.exports = { USUARIO, cabeceraAdmin };
