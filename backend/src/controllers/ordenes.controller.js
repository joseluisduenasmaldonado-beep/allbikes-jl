const repo = require('../repositories/ordenes.repository');
const { validarOrden, validarEstadoOrden } = require('../validators/ordenes.validator');
const AppError = require('../utils/AppError');
const { assertValid, parseId } = require('../utils/http');

const NO_ENCONTRADA = 'Orden no encontrada.';

async function listar(req, res) {
  res.json(await repo.findAll());
}

async function obtener(req, res) {
  const orden = await repo.findById(parseId(req.params.id));
  if (!orden) throw AppError.notFound(NO_ENCONTRADA);
  res.json(orden);
}

async function crear(req, res) {
  assertValid(validarOrden(req.body));
  const { bicicleta_id, descripcion, estado, total } = req.body;
  const id = await repo.create({
    bicicleta_id: Number(bicicleta_id),
    descripcion: descripcion.trim(),
    estado: estado || 'recibida',
    total: total ?? 0,
  });
  res.status(201).json({ id, message: 'Orden de trabajo creada.' });
}

async function cambiarEstado(req, res) {
  const id = parseId(req.params.id);
  assertValid(validarEstadoOrden(req.body.estado));
  if (!(await repo.updateEstado(id, req.body.estado))) throw AppError.notFound(NO_ENCONTRADA);
  res.json({ message: 'Estado actualizado.' });
}

async function eliminar(req, res) {
  if (!(await repo.remove(parseId(req.params.id)))) throw AppError.notFound(NO_ENCONTRADA);
  res.json({ message: 'Orden eliminada.' });
}

module.exports = { listar, obtener, crear, cambiarEstado, eliminar };
