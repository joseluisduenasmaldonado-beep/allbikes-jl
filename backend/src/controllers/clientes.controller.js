const repo = require('../repositories/clientes.repository');
const { validarCliente } = require('../validators/clientes.validator');
const AppError = require('../utils/AppError');
const { assertValid, parseId, optionalTrim } = require('../utils/http');

const NO_ENCONTRADO = 'Cliente no encontrado.';

function datosCliente({ nombre, telefono, email }) {
  return { nombre: nombre.trim(), telefono: telefono.trim(), email: optionalTrim(email) };
}

async function listar(req, res) {
  res.json(await repo.findAll());
}

async function obtener(req, res) {
  const cliente = await repo.findById(parseId(req.params.id));
  if (!cliente) throw AppError.notFound(NO_ENCONTRADO);
  res.json(cliente);
}

async function crear(req, res) {
  assertValid(validarCliente(req.body));
  const id = await repo.create(datosCliente(req.body));
  res.status(201).json({ id, message: 'Cliente creado.' });
}

async function actualizar(req, res) {
  const id = parseId(req.params.id);
  assertValid(validarCliente(req.body));
  if (!(await repo.update(id, datosCliente(req.body)))) throw AppError.notFound(NO_ENCONTRADO);
  res.json({ message: 'Cliente actualizado.' });
}

// Falla con 409 si tiene bicicletas asociadas (lo traduce el manejador de errores).
async function eliminar(req, res) {
  if (!(await repo.remove(parseId(req.params.id)))) throw AppError.notFound(NO_ENCONTRADO);
  res.json({ message: 'Cliente eliminado.' });
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
