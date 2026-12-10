const repo = require('../repositories/bicicletas.repository');
const { validarBicicleta } = require('../validators/bicicletas.validator');
const AppError = require('../utils/AppError');
const { assertValid, parseId, optionalTrim } = require('../utils/http');

const NO_ENCONTRADA = 'Bicicleta no encontrada.';

function datosBicicleta({ cliente_id, marca, modelo, color, anio }) {
  return {
    cliente_id: Number(cliente_id),
    marca: marca.trim(),
    modelo: optionalTrim(modelo),
    color: optionalTrim(color),
    anio: anio ?? null,
  };
}

async function listar(req, res) {
  res.json(await repo.findAll());
}

async function obtener(req, res) {
  const bici = await repo.findById(parseId(req.params.id));
  if (!bici) throw AppError.notFound(NO_ENCONTRADA);
  res.json(bici);
}

async function crear(req, res) {
  assertValid(validarBicicleta(req.body));
  const id = await repo.create(datosBicicleta(req.body));
  res.status(201).json({ id, message: 'Bicicleta registrada.' });
}

async function actualizar(req, res) {
  const id = parseId(req.params.id);
  assertValid(validarBicicleta(req.body));
  if (!(await repo.update(id, datosBicicleta(req.body)))) throw AppError.notFound(NO_ENCONTRADA);
  res.json({ message: 'Bicicleta actualizada.' });
}

// Falla con 409 si tiene órdenes de trabajo.
async function eliminar(req, res) {
  if (!(await repo.remove(parseId(req.params.id)))) throw AppError.notFound(NO_ENCONTRADA);
  res.json({ message: 'Bicicleta eliminada.' });
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
