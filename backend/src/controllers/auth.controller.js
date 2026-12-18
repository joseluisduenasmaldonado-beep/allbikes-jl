const repo = require('../repositories/usuarios.repository');
const { validarLogin, validarCambioClave } = require('../validators/usuarios.validator');
const AppError = require('../utils/AppError');
const { assertValid } = require('../utils/http');
const { cifrarClave, compararClave, crearSesion } = require('../utils/sesion');

// Un solo mensaje para correo inexistente, contraseña mala o usuario desactivado:
// así no se puede averiguar qué correos tienen cuenta.
const CREDENCIALES_MALAS = 'Correo o contraseña incorrectos.';

async function login(req, res) {
  assertValid(validarLogin(req.body));
  const email = req.body.email.trim().toLowerCase();
  const usuario = await repo.findByEmail(email);
  const claveCorrecta = await compararClave(req.body.password, usuario?.password_hash);

  let motivo = 'ok';
  if (!usuario) motivo = 'usuario_inexistente';
  else if (!claveCorrecta) motivo = 'clave_incorrecta';
  else if (!usuario.activo) motivo = 'usuario_inactivo';

  await repo.registrarAcceso({ usuarioId: usuario?.id ?? null, email, ip: req.ip, exito: motivo === 'ok', motivo });
  if (motivo !== 'ok') throw AppError.unauthorized(CREDENCIALES_MALAS);

  await repo.marcarAcceso(usuario.id);
  res.json(crearSesion(usuario));
}

// req.usuario lo pone requerirSesion (middlewares/seguridad.js).
function yo(req, res) {
  const { id, nombre, email } = req.usuario;
  res.json({ id, nombre, email });
}

async function cambiarClave(req, res) {
  assertValid(validarCambioClave(req.body, req.usuario));
  const hash = await repo.findHash(req.usuario.id);
  if (!(await compararClave(req.body.actual, hash))) {
    throw AppError.badRequest('La contraseña actual no es correcta.');
  }
  await repo.cambiarClave(req.usuario.id, await cifrarClave(req.body.nueva));
  // Las demás sesiones quedan cerradas; esta recibe un token nuevo.
  res.json(crearSesion({ ...req.usuario, sesion_version: req.usuario.sesion_version + 1 }));
}

async function accesos(req, res) {
  res.json(await repo.ultimosAccesos(50));
}

module.exports = { login, yo, cambiarClave, accesos };
