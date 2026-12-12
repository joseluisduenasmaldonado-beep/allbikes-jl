// Monta los routers de cada recurso bajo /api.
const { Router } = require('express');
const { soloAdmin } = require('../middlewares/seguridad');

const router = Router();

// Página web pública (enviar reservas y mensajes es libre; consultarlos exige la clave)
router.use('/reservas', require('./reservas.routes'));
router.use('/contacto', require('./contacto.routes'));

// Gestión del taller: todo exige la clave de administración
router.use('/clientes', soloAdmin, require('./clientes.routes'));
router.use('/bicicletas', soloAdmin, require('./bicicletas.routes'));
router.use('/ordenes', soloAdmin, require('./ordenes.routes'));

module.exports = router;
