// Monta los routers de cada recurso bajo /api.
const { Router } = require('express');

const router = Router();

// Página web pública
router.use('/reservas', require('./reservas.routes'));
router.use('/contacto', require('./contacto.routes'));

// Gestión del taller
router.use('/clientes', require('./clientes.routes'));
router.use('/bicicletas', require('./bicicletas.routes'));
router.use('/ordenes', require('./ordenes.routes'));

module.exports = router;
