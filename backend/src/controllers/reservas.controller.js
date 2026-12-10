const repo = require('../repositories/reservas.repository');
const { validarReserva, validarEstadoReserva } = require('../validators/reservas.validator');
const AppError = require('../utils/AppError');
const { assertValid, parseId, optionalTrim } = require('../utils/http');

async function listar(req, res) {
  res.json(await repo.findAll());
}

async function crear(req, res) {
  assertValid(validarReserva(req.body));
  const { name, phone, email, services, date, time, notes } = req.body;
  const id = await repo.create({
    name: name.trim(),
    phone: phone.trim(),
    email: email.trim(),
    date,
    time: time || null,
    notes: optionalTrim(notes),
    services: services.map((s) => s.trim()),
  });
  res.status(201).json({ id, message: 'Reserva creada.' });
}

async function cambiarEstado(req, res) {
  const id = parseId(req.params.id);
  assertValid(validarEstadoReserva(req.body.estado));
  if (!(await repo.updateEstado(id, req.body.estado))) throw AppError.notFound('Reserva no encontrada.');
  res.json({ message: 'Estado actualizado.' });
}

async function eliminar(req, res) {
  const id = parseId(req.params.id);
  if (!(await repo.remove(id))) throw AppError.notFound('Reserva no encontrada.');
  res.json({ message: 'Reserva eliminada.' });
}

module.exports = { listar, crear, cambiarEstado, eliminar };
