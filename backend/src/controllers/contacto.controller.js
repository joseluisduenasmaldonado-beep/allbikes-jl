const repo = require('../repositories/contacto.repository');
const { validarContacto } = require('../validators/contacto.validator');
const { assertValid } = require('../utils/http');

async function crear(req, res) {
  assertValid(validarContacto(req.body));
  const { name, email, message } = req.body;
  const id = await repo.create({ name: name.trim(), email: email.trim(), message: message.trim() });
  res.status(201).json({ id, message: 'Mensaje recibido.' });
}

async function listar(req, res) {
  res.json(await repo.findAll());
}

module.exports = { crear, listar };
