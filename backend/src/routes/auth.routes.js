const { Router } = require('express');
const ctrl = require('../controllers/auth.controller');
const h = require('../middlewares/asyncHandler');
const { exigirConfiguracion, limitarIntentos, soloAdmin } = require('../middlewares/seguridad');

const router = Router();

// El login cuenta los intentos fallidos por IP (mismo freno que las rutas de gestión).
router.post('/login', exigirConfiguracion, limitarIntentos, h(ctrl.login));
router.get('/yo', soloAdmin, h(ctrl.yo));
router.post('/cambiar-clave', soloAdmin, h(ctrl.cambiarClave));
router.get('/accesos', soloAdmin, h(ctrl.accesos));

module.exports = router;
