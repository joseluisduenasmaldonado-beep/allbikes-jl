// Monta los routers de cada recurso bajo /api.
const { Router } = require('express');
const { soloAdmin } = require('../middlewares/seguridad');

const router = Router();

// Inicio de sesión del panel de administración
router.use('/auth', require('./auth.routes'));

// Página web pública (enviar reservas y mensajes es libre; consultarlos exige sesión)
router.use('/reservas', require('./reservas.routes'));
router.use('/contacto', require('./contacto.routes'));

// Gestión del taller: todo exige sesión en el panel
router.use('/clientes', soloAdmin, require('./clientes.routes'));
router.use('/bicicletas', soloAdmin, require('./bicicletas.routes'));
router.use('/ordenes', soloAdmin, require('./ordenes.routes'));

module.exports = router;
